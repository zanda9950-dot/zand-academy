import { account, teams, functions } from './appwrite';

const FUNCTION_ID = '6b2b0bf50002a56aba75';

export async function registerStudent(email, password, fullName) {
  const execution = await functions.createExecution({
    functionId: FUNCTION_ID,
    body: JSON.stringify({ email, password, fullName }),
    async: false,
    method: 'POST'
  });

  let result;

  try {
    result = JSON.parse(execution.responseBody || '{}');
  } catch {
    throw new Error('پاسخ سرور قابل خواندن نیست.');
  }

  if (
    execution.responseStatusCode < 200 ||
    execution.responseStatusCode >= 300 ||
    !result.success
  ) {
    throw new Error(result.message || 'ساخت حساب هنرجو انجام نشد.');
  }

  return result;
}

export async function loginStudent(email, password) {
  return await account.createEmailPasswordSession(email, password);
}

export async function logoutStudent() {
  return await account.deleteSession('current');
}

export async function getCurrentUser() {
  try {
    return await account.get();
  } catch {
    return null;
  }
}

export async function isTeacher() {
  try {
    const result = await teams.list();

    return result.teams.some(
      team => team.$id === 'zand_teachers'
    );
  } catch {
    return false;
  }
}