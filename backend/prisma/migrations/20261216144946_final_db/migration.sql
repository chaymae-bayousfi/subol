/*
  Warnings:

  - The values [BENI_MELLAAL_KHENIFRA] on the enum `Region` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "Region_new" AS ENUM ('TANGER_TETOUAN_ALHOCEIMA', 'ORIENTAL', 'FES_MEKNES', 'RABAT_SALE_KENITRA', 'BENI_MELLAL_KHENIFRA', 'CASABLANCA_SETTAT', 'MARRAKECH_SAFI', 'DRAA_TAFILALET', 'SOUS_MASSA', 'GUELMIM_OUED_NOUN', 'LAAYOUNE_SAKIA_ELHAMRA', 'DAKHLA_OUED_ED_DHAB');
ALTER TABLE "Destination" ALTER COLUMN "region" TYPE "Region_new" USING ("region"::text::"Region_new");
ALTER TYPE "Region" RENAME TO "Region_old";
ALTER TYPE "Region_new" RENAME TO "Region";
DROP TYPE "public"."Region_old";
COMMIT;
