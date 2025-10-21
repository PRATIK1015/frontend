import http from "../http";
import { auth } from "@/lib/firebase";

const BASE_PATH = process.env.NEXT_PUBLIC_BACKEND_END_POINT;

export interface ProfileData {
  id: string;
  name: string;
  email: string;
}

export const signin = async (data: { email: string; password: string }) => {

    const response = await http.post(`/api/auth/signin`, {
    body: data,
  });
  return response;
};


export const signup = async (data: { name: string; email: string; password: string }) => {
  
  const response = await http.post(`/api/auth/signup`, {
    body: data,
  });
  return response;
};

// export const getProfile = async () => {
//   try {
//     let user = auth.currentUser;
//     let token: string | null = null;

//     if (user) {
//       token = await user.getIdToken(true);
//     } else {
//       token = localStorage.getItem("token");

//       if (!token) {
//         throw new Error("User not logged in");
//       }
//       const response = await fetch(
//         `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${process.env.NEXT_PUBLIC_FIREBASE_API_KEY}`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ idToken: token }),
//         }
//       );

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.error?.message || "Failed to fetch user profile");
//       }

//       user = data.users[0];
//     }
//     if(!user){
//       throw Error("User not found.")
//     }

//     return {
//       uid: user.uid,
//       email: user.email,
//       name: user.displayName,
//       // token,
//     };
//   } catch (error: any) {
//     throw new Error(error.message || "Failed to fetch profile from Firebase");
//   }
// };

export const getProfile = async () => {
  const response = await http.get(`/api/auth/profile`);
  return response;
};

const authService = {
  signin,
  signup,
  getProfile
};

export default authService;
