import { createSupabaseAdminClient } from "../lib/supabase/admin";
import { storageBuckets } from "../lib/supabase/storage";

async function main() {
  const supabase = createSupabaseAdminClient();

  for (const bucketName of Object.values(storageBuckets)) {
    const { data: existing } = await supabase.storage.getBucket(bucketName).catch(() => ({ data: null }));

    if (existing) {
      console.log(`Bucket already exists: ${bucketName}`);
      continue;
    }

    const { error } = await supabase.storage.createBucket(bucketName, {
      public: false,
      fileSizeLimit: 20 * 1024 * 1024,
      allowedMimeTypes: ["application/pdf", "image/jpeg", "image/png", "image/webp"],
    });

    if (error) {
      console.error(`Failed to create bucket ${bucketName}:`, error.message);
      process.exitCode = 1;
      continue;
    }

    console.log(`Created bucket: ${bucketName}`);
  }
}

main().catch((error) => {
  console.error("Storage setup failed:", error);
  process.exit(1);
});
