export const mockSession = import.meta.env.DEV && import.meta.env.MODE === "mock"

export const config = {
  cognitoOrigin: import.meta.env.VITE_COGNITO_ORIGIN ?? "",
  clientId: import.meta.env.VITE_COGNITO_CLIENT_ID ?? "",
  apiOrigin: mockSession ? "http://127.0.0.1:3000" : (import.meta.env.VITE_API_ORIGIN ?? ""),
}
