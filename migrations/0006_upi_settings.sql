-- Add editable UPI payment details to festival_settings
ALTER TABLE festival_settings ADD COLUMN upi_id TEXT DEFAULT '';
ALTER TABLE festival_settings ADD COLUMN upi_payee_name TEXT DEFAULT '';
ALTER TABLE festival_settings ADD COLUMN upi_note TEXT DEFAULT '';
