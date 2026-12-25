import apiClient, { handleRequest } from "./apiClient";
import { SUPERADMIN } from "./endpoints";

/** Public contact form: { name, contact, hospital?, message? } */
export const sendContactMessage = (data) => handleRequest(() => apiClient.post(SUPERADMIN.CONTACT, data));
