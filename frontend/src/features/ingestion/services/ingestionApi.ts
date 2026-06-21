export function uploadFile(
  file: File,
  onProgress: (percent: number) => void,
): Promise<any> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const base = (import.meta as any)?.env?.VITE_API_BASE_URL || '';
    const url = `${base}/v1/resume/ingest`;

    xhr.open('POST', url, true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      const responseText = xhr.responseText || '';
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const json = responseText ? JSON.parse(responseText) : {};
          resolve(json);
        } catch (err) {
          resolve({});
        }
      } else {
        let errorMessage = `Upload failed with status ${xhr.status}`;
        try {
          const json = responseText ? JSON.parse(responseText) : {};
          if (json?.message) {
            errorMessage = String(json.message);
          } else if (json?.error) {
            errorMessage = String(json.error);
          }
        } catch (_err) {
          // ignore invalid JSON
        }
        reject(new Error(errorMessage));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during upload.'));

    const fd = new FormData();
    fd.append('file', file);

    xhr.send(fd);
  });
}

export default uploadFile;
