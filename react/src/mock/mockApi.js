import { mockMenu } from './mockData';

export const getMenu = async (job_id) => {
  await new Promise((r) => setTimeout(r, 600));
  return mockMenu;
};

export const patchDish = async (job_id, dish_id, updatedFields) => {
  await new Promise((r) => setTimeout(r, 600));
  return { dish_id, updated_fields: updatedFields, updated_at: new Date().toISOString() };
};

export const sendToOwner = async (job_id) => {
  await new Promise((r) => setTimeout(r, 600));
  return { notified_at: new Date().toISOString(), channel: 'whatsapp' };
};

export const ownerSubmit = async (job_id) => {
  await new Promise((r) => setTimeout(r, 600));
  return { submitted_at: new Date().toISOString(), changes_count: 3 };
};

export const approveMenu = async (job_id) => {
  await new Promise((r) => setTimeout(r, 600));
  return { approved_at: new Date().toISOString(), dishes_published: 8 };
};

export const rejectMenu = async (job_id, reason) => {
  await new Promise((r) => setTimeout(r, 600));
  return { rejected_at: new Date().toISOString() };
};

export const uploadMenu = async (file) => {
  await new Promise((r) => setTimeout(r, 1500));
  // simulate occasional failure — remove if you want it to always succeed
  return { job_id: 'fitshield_job_001', status: 'processing' };
};
