export const mockSession = import.meta.env.DEV && import.meta.env.MODE === "mock"

export const config = {
  cognitoOrigin: "",
  clientId: "",
  apiOrigin: mockSession ? "http://127.0.0.1:3000" : "",
}
