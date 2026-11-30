interface ImgBBResponse {
  success?: boolean;
  data?: { url?: string };
  error?: { message?: string };
}

export async function enviarImagemParaImgBB(base64Image: string) {
  const apiKey = process.env.EXPO_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error('Configure EXPO_PUBLIC_IMGBB_API_KEY para enviar capas.');
  }

  const formData = new FormData();
  formData.append('image', base64Image);

  const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    body: formData,
  });
  const result = await response.json() as ImgBBResponse;

  if (!response.ok || !result.success || !result.data?.url) {
    throw new Error(result.error?.message ?? 'O ImgBB não conseguiu enviar a imagem.');
  }

  return result.data.url;
}