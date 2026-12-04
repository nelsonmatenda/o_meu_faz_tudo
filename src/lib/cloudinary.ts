export const MAX_PHOTOS = 4;
export const MAX_FILE_MB = 5;
export const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;
export const TARGET_EDGE = 1600;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function isMockMode(): boolean {
  const cloud = import.meta.env.PUBLIC_CLOUDINARY_CLOUD_NAME ?? '';
  const preset = import.meta.env.PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? '';
  return !cloud || !preset || cloud.startsWith('mock') || preset.startsWith('mock');
}

async function decodeImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      // Safari e formatos exóticos: cair para <img>.
    }
  }

  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não foi possível ler a imagem.'));
    };
    image.src = url;
  });
}

export async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) {
    throw new Error('O ficheiro selecionado não é uma imagem.');
  }

  if (file.size <= 450_000) {
    return file;
  }

  try {
    const image = await decodeImage(file);
    const width = 'width' in image ? image.width : 0;
    const height = 'height' in image ? image.height : 0;
    if (!width || !height) return file;

    const scale = Math.min(1, TARGET_EDGE / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));

    const context = canvas.getContext('2d');
    if (!context) return file;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    if ('close' in image && typeof image.close === 'function') {
      image.close();
    }

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/webp', 0.82);
    });

    if (!blob) return file;

    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', {
      type: 'image/webp',
    });
  } catch {
    // Se a compressão falhar, o original segue para o Cloudinary.
    return file;
  }
}

export async function uploadPhoto(
  file: File,
  onProgress?: (progress: number) => void,
): Promise<string> {
  if (isMockMode()) {
    for (let step = 1; step <= 6; step += 1) {
      await wait(140);
      onProgress?.(step / 6);
    }
    return new URL('/images/foto-mock.jpg', window.location.origin).href;
  }

  const cloud = import.meta.env.PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = import.meta.env.PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(
      'POST',
      `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
    );

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress?.(event.loaded / event.total);
      }
    };

    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText) as {
          secure_url?: string;
          error?: { message?: string };
        };
        if (xhr.status >= 200 && xhr.status < 300 && json.secure_url) {
          onProgress?.(1);
          resolve(json.secure_url);
          return;
        }
        reject(new Error(json.error?.message ?? 'O envio da fotografia falhou.'));
      } catch {
        reject(new Error('Resposta inválida do serviço de fotografias.'));
      }
    };

    xhr.onerror = () => reject(new Error('Falha de rede ao enviar a fotografia.'));

    const body = new FormData();
    body.append('file', file);
    body.append('upload_preset', preset);
    xhr.send(body);
  });
}
