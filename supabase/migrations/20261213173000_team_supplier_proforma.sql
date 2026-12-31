BEGIN;
ALTER TABLE public.team_supplier_documents DROP CONSTRAINT team_supplier_documents_document_type_check;
ALTER TABLE public.team_supplier_documents ADD CONSTRAINT team_supplier_documents_document_type_check CHECK (document_type IN ('Tax Invoice','Payment Receipt','Proforma Invoice'));
COMMIT;
