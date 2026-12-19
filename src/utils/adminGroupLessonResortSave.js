import axios from './axios';
import {
  createGroupLessonResortConfig,
  updateGroupLessonResortConfig,
} from '../redux/slices/groupLessonResortConfig';
import { groupLessonConfigApiBase } from './adminGroupLessonResortForm';

export async function uploadGroupLessonImage({ form, imageFile, useResortAdmin }) {
  if (!imageFile) return form.imageUrl || null;
  const presignedParams = form.id ? { configId: form.id } : { resort: form.resort };
  const presignedResponse = await axios.get(`${groupLessonConfigApiBase(useResortAdmin)}/image-presigned-url`, {
    params: presignedParams,
  });
  const { presignedUrl, imageUrl: uploadedPublicUrl } = presignedResponse.data || {};
  if (typeof presignedUrl !== 'string' || !presignedUrl.startsWith('http')) {
    throw new Error('No se pudo obtener la URL firmada para subir la imagen');
  }
  const uploadResponse = await fetch(presignedUrl, {
    method: 'PUT',
    headers: { 'Content-Type': imageFile.type || 'application/octet-stream' },
    body: imageFile,
  });
  if (!uploadResponse.ok) {
    const errText = await uploadResponse.text().catch(() => '');
    throw new Error(
      errText ? `Error al subir la imagen (${uploadResponse.status})` : 'Error al subir la imagen',
    );
  }
  return uploadedPublicUrl || presignedUrl.split('?')[0];
}

export function groupLessonSavePayload(form, imageUrl, useResortAdmin) {
  return {
    id: form.id,
    resort: form.resort,
    price: form.price,
    currency: form.currency,
    imageUrl: imageUrl || null,
    title: form.title,
    description: form.description,
    includesGear: form.includesGear,
    skiLevel: form.skiLevel,
    minAge: form.minAge,
    minDays: form.minDays,
    startTime: form.startTime,
    endTime: form.endTime,
    indexPosition: form.indexPosition,
    esFaqs: form.esFaqs,
    enFaqs: form.enFaqs,
    ptFaqs: form.ptFaqs,
    useResortAdmin,
  };
}

export async function saveGroupLessonResortConfig({ dispatch, form, imageFile, useResortAdmin }) {
  const imageUrl = await uploadGroupLessonImage({ form, imageFile, useResortAdmin });
  const payload = groupLessonSavePayload(form, imageUrl, useResortAdmin);
  const isEdit = form.id != null;
  const action = isEdit
    ? await dispatch(updateGroupLessonResortConfig(payload))
    : await dispatch(createGroupLessonResortConfig(payload));
  const fulfilled = isEdit
    ? updateGroupLessonResortConfig.fulfilled.match(action)
    : createGroupLessonResortConfig.fulfilled.match(action);
  if (!fulfilled) {
    const msg =
      typeof action.payload === 'string'
        ? action.payload
        : action.payload?.message || 'No se pudo guardar';
    throw new Error(msg);
  }
  return action.payload;
}
