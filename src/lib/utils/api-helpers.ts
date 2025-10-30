// Utility functions for API calls
export function getJwtToken() {
  return localStorage.getItem('jwt_token');
}

export function getUserDataFromCookie() {
  try {
    const cookieString = document.cookie.split('; ').find(row => row.startsWith('user_data='));

    if (!cookieString) return null;

    let cookieValue = cookieString.split('=')[1];

    if (cookieValue.startsWith('"') && cookieValue.endsWith('"')) {
      cookieValue = cookieValue.slice(1, -1);
    }

    const decodedValue = decodeURIComponent(cookieValue);
    const cleanedValue = decodedValue.replace(/\\"/g, '"').replace(/\\054/g, ',');

    const userData = JSON.parse(cleanedValue);
    return userData;
  } catch (error) {
    console.error('Error parsing user_data cookie:', error);
    return null;
  }
}

export const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};
