'use client';

import { useEffect, useState } from 'react';
import { fetchSubmitterOptions } from '@/features/metadata/api/metadataApi';
import { MAX_ATTACHMENT_BYTES, MAX_FILES_PER_UPLOAD, MAX_UPLOAD_TOTAL_BYTES } from '@/lib/attachments';

export interface UploadLimits {
  /** Most files one response, or one status of a case, may carry. */
  maxFiles: number;
  maxFileBytes: number;
  maxTotalBytes: number;
}

const DEFAULT_LIMITS: UploadLimits = {
  maxFiles: MAX_FILES_PER_UPLOAD,
  maxFileBytes: MAX_ATTACHMENT_BYTES,
  maxTotalBytes: MAX_UPLOAD_TOTAL_BYTES,
};

/** The limits the server enforces (`upload_limits`), with its defaults until they arrive or if they cannot be read. */
export function useUploadLimits(): UploadLimits {
  const [limits, setLimits] = useState<UploadLimits>(DEFAULT_LIMITS);

  useEffect(() => {
    let ignore = false;
    Promise.resolve()
      .then(() => fetchSubmitterOptions({ include_phone_extensions: false }))
      .then((options) => {
        const served = options?.upload_limits;
        if (ignore || !served) return;
        setLimits({
          maxFiles: served.max_files,
          maxFileBytes: served.max_file_bytes,
          maxTotalBytes: served.max_total_bytes,
        });
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  return limits;
}
