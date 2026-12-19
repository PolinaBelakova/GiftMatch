ALTER TABLE products
ADD COLUMN source TEXT,
ADD COLUMN external_id TEXT;

ALTER TABLE products
ADD CONSTRAINT products_source_external_id_unique
UNIQUE (source, external_id);