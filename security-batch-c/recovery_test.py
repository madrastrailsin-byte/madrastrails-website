import unittest, tempfile
from pathlib import Path
from recovery import local_db, safe_member, storage_manifest
class RecoveryGuards(unittest.TestCase):
    def test_local_only(self):
        self.assertEqual(local_db('postgresql://localuser@127.0.0.1:5432/mt_security_rehearsal_test'),'mt_security_rehearsal_test')
        for url in ['postgresql://u@db.example.com/mt_security_rehearsal','postgresql://u@localhost/postgres','postgresql://u@localhost/mt_security_rehearsal?host=remote','postgresql://localhost/mt_security_rehearsal']:
            with self.assertRaises(ValueError):local_db(url)
    def test_archive_paths(self):
        self.assertEqual(str(safe_member('bucket/synthetic.pdf')),'bucket/synthetic.pdf')
        for p in ['../file','a/../../b','/root','a\\b','']:
            with self.assertRaises(ValueError):safe_member(p)
    def test_storage_hash_and_link_denial(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d);(p/'sample').write_bytes(b'synthetic')
            self.assertEqual(len(storage_manifest(p)['sample']),64)
            (p/'link').symlink_to(p/'sample')
            with self.assertRaises(ValueError):storage_manifest(p)
if __name__=='__main__':unittest.main()
