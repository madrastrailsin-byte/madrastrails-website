#!/usr/bin/env python3
"""Local disposable rehearsal only. Requires psql, pg_dump, pg_restore, age.
No cloud credentials, keyring, or plaintext database files are written.
"""
import argparse, hashlib, json, os, re, shutil, subprocess, tarfile, tempfile
from pathlib import Path, PurePosixPath
from urllib.parse import urlsplit, unquote

SCHEMAS = ('public','auth','storage','mt_security')

def local_db(raw):
    u=urlsplit(raw)
    if (not u.username or u.scheme not in ('postgres','postgresql') or u.hostname not in ('localhost','127.0.0.1','::1') or u.query or u.fragment or not re.fullmatch(r'/mt_security_rehearsal(?:_[a-z0-9_]+)?',u.path)):
        raise ValueError('Only named local rehearsal databases are allowed')
    return u.path[1:]

def env_for(raw):
    env={k:v for k,v in os.environ.items() if not k.startswith(('PG','MT_','SUPABASE_','NEXT_PUBLIC_'))}
    u=urlsplit(raw)
    env['PGDATABASE']=u.path[1:];env['PGHOST']=u.hostname or 'localhost';env['PGPORT']=str(u.port or 5432);env['PGPASSFILE']=os.devnull
    if u.username is not None:env['PGUSER']=unquote(u.username)
    if u.password is not None:env['PGPASSWORD']=unquote(u.password)
    env['PGOPTIONS']='-c statement_timeout=120000 -c lock_timeout=5000 -c timezone=UTC'
    return env

def run(args,env=None,data=None):
    p=subprocess.run(args,input=data,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,env=env,timeout=180)
    if p.returncode: raise RuntimeError('Rehearsal command failed: '+args[0])
    return p.stdout

def pipe(a,b,env=None,out=None):
    with subprocess.Popen(a,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,env=env) as p:
        try:
            with subprocess.Popen(b,stdin=p.stdout,stdout=out or subprocess.DEVNULL,stderr=subprocess.DEVNULL,env=env) as q:
                p.stdout.close(); code=q.wait(timeout=300)
                if code or p.wait(timeout=300): raise RuntimeError('Backup/restore stream failed')
        finally:
            if p.poll() is None: p.kill();p.wait()

def psql(env,sql):
    return run(['psql','-X','-qAt','-w','-v','ON_ERROR_STOP=1'],env,sql.encode()).decode().strip()

def quote(s): return '"'+s.replace('"','""')+'"'

def fingerprint(env):
    names=json.loads(psql(env,"select coalesce(jsonb_agg(jsonb_build_array(n.nspname,c.relname) order by n.nspname,c.relname),'[]') from pg_class c join pg_namespace n on n.oid=c.relnamespace where c.relkind='r' and n.nspname in ('public','auth','storage','mt_security');"))
    result={}
    for schema,table in names:
        name=quote(schema)+'.'+quote(table)
        result[schema+'.'+table]=psql(env,f"select count(*)::text||':'||md5(coalesce(string_agg(h,'' order by h),'')) from (select md5(to_jsonb(t)::text) h from {name} t) s;")
    return result

def digest(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for chunk in iter(lambda:f.read(1024*1024),b''):h.update(chunk)
    return h.hexdigest()

def storage_manifest(root):
    if not root.is_dir() or root.is_symlink(): raise ValueError('Storage must be a regular directory')
    files={}
    for p in sorted(root.rglob('*')):
        if p.is_symlink() or not (p.is_file() or p.is_dir()): raise ValueError('Unsupported storage entry')
        if p.is_file(): files[p.relative_to(root).as_posix()]=digest(p)
    return files

def safe_member(name):
    p=PurePosixPath(name)
    if p.is_absolute() or '..' in p.parts or not p.parts or name.startswith('/') or '\\' in name: raise ValueError('Unsafe archive member')
    return p

def storage_extract(archive,identity,target):
    # Only regular files and directories; never tar symlinks or hard links.
    with subprocess.Popen(['age','-d','-i',str(identity),str(archive)],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL) as p:
        try:
            with tarfile.open(fileobj=p.stdout,mode='r|') as tf:
                seen=set()
                for member in tf:
                    rel=safe_member(member.name);dest=target.joinpath(*rel.parts)
                    if rel in seen: raise ValueError('Duplicate archive entry')
                    seen.add(rel)
                    if member.isdir(): dest.mkdir(parents=True,exist_ok=True,mode=0o700)
                    elif member.isfile():
                        dest.parent.mkdir(parents=True,exist_ok=True,mode=0o700)
                        with tf.extractfile(member) as f, dest.open('xb') as out: shutil.copyfileobj(f,out)
                        dest.chmod(0o600)
                    else: raise ValueError('Unsupported archive member')
            while p.stdout.read(65536): pass
            if p.wait(timeout=300): raise RuntimeError('Storage decryption failed')
        finally:
            if p.poll() is None:p.kill();p.wait()

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action',choices=['backup','restore']);parser.add_argument('--bundle',type=Path,required=True);parser.add_argument('--storage',type=Path,required=True)
    parser.add_argument('--recipient');parser.add_argument('--identity',type=Path)
    args=parser.parse_args()
    if os.environ.get('MT_DISPOSABLE_DATABASE')!='YES': raise ValueError('Explicit disposable DB flag required')
    raw=os.environ.get('MT_REHEARSAL_DB_URL','');name=local_db(raw);env=env_for(raw)
    if psql(env,'select current_database();')!=name:raise ValueError('Database identity mismatch')
    if args.bundle.is_symlink() or args.storage.is_symlink():raise ValueError('Do not use symlink roots')
    bundle=args.bundle.resolve();storage=args.storage.resolve()
    if bundle==storage or bundle in storage.parents or storage in bundle.parents:raise ValueError('Keep backup and storage paths separate')
    os.umask(0o077)
    if args.action=='backup':
        # Native age recipients only: legacy X25519 or post-quantum hybrid.
        if not args.recipient or not re.fullmatch(r'age1(?:[0-9a-z]{58}|pq1[0-9a-z]{1,4096})',args.recipient):raise ValueError('Provide a native age public recipient, not its secret key')
        # Delegate actual recipient decoding and validation to age itself.
        run(['age','-r',args.recipient],data=b'')
        if bundle.exists(): raise ValueError('Choose a new backup directory')
        bundle.parent.mkdir(parents=True,exist_ok=True)
        temp=Path(tempfile.mkdtemp(prefix='.mt-recovery-',dir=bundle.parent))
        try:
            before=fingerprint(env);files=storage_manifest(storage)
            with (temp/'database.age').open('xb') as out:pipe(['pg_dump','-w','-Fc'],['age','-r',args.recipient],env,out)
            # Archive only enumerated regular files from the explicitly selected storage export.
            with (temp/'storage.age').open('xb') as archive, subprocess.Popen(['age','-r',args.recipient],stdin=subprocess.PIPE,stdout=archive,stderr=subprocess.DEVNULL) as p:
                with tarfile.open(fileobj=p.stdin,mode='w|') as tf:
                    for rel in files:
                        tf.add(storage/rel,arcname=rel,recursive=False)
                p.stdin.close()
                if p.wait(timeout=300):raise RuntimeError('Storage encryption failed')
            if before!=fingerprint(env) or files!=storage_manifest(storage):raise RuntimeError('Data changed during backup; quiesce writers and retry')
            manifest={'version':1,'source':name,'tables':before,'storage':files,'cipher_sha256':{n:digest(temp/n) for n in ('database.age','storage.age')}}
            encrypted=run(['age','-r',args.recipient],data=json.dumps(manifest).encode())
            (temp/'manifest.age').write_bytes(encrypted)
            temp.rename(bundle)
            print(f'Encrypted rehearsal backup created: {len(before)} tables, {len(files)} files. Restore proof pending.')
        finally:
            if temp.exists():shutil.rmtree(temp)
    else:
        if not args.identity or not args.identity.is_file():raise ValueError('Supply the separately held age identity')
        identity=args.identity.resolve()
        if bundle in identity.parents or storage in identity.parents:raise ValueError('Keep recovery identity outside backup and storage')
        m=json.loads(run(['age','-d','-i',str(identity),str(bundle/'manifest.age')]))
        if m['version']!=1 or m['source']==name:raise ValueError('Restore to a different disposable database')
        for n in ('database.age','storage.age'):
            if digest(bundle/n)!=m['cipher_sha256'][n]:raise ValueError('Encrypted archive checksum mismatch')
        if psql(env,"select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where c.relkind in ('r','p','v','m','S') and n.nspname not like 'pg_%' and n.nspname<>'information_schema';")!='0':raise ValueError('Restore target must be empty; provision platform roles separately')
        if storage.exists():raise ValueError('Restore storage target must not exist')
        storage.parent.mkdir(parents=True,exist_ok=True);tmp=Path(tempfile.mkdtemp(prefix='.mt-storage-',dir=storage.parent))
        try:
            storage_extract(bundle/'storage.age',identity,tmp)
            if storage_manifest(tmp)!=m['storage']:raise ValueError('Restored storage checksum mismatch')
            # Roles/extensions must be pre-provisioned compatibly. No --clean or --create.
            pipe(['age','-d','-i',str(identity),str(bundle/'database.age')],['pg_restore','-w','--exit-on-error','--single-transaction','-d',name],env)
            if fingerprint(env)!=m['tables']:raise ValueError('Restored database fingerprints differ; discard only this rehearsal database')
            tmp.rename(storage)
            print(f'Recovery verified: {len(m["tables"])} table fingerprints, {len(m["storage"])} storage file checksums.')
        finally:
            if tmp.exists():shutil.rmtree(tmp)

if __name__=='__main__':
    try:main()
    except Exception as exc:
        # Never display connection URLs, decrypted manifests or raw database errors.
        print('Recovery rehearsal stopped. Check local DB, tools, backup integrity and permissions. Error class:',type(exc).__name__)
        raise SystemExit(1)
