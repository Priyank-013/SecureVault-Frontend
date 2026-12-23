[1mdiff --git a/src/api/api.js b/src/api/api.js[m
[1mindex ce2cb02..6f07d4e 100644[m
[1m--- a/src/api/api.js[m
[1m+++ b/src/api/api.js[m
[36m@@ -12,7 +12,7 @@[m [masync function parseError(response) {[m
 function handleRateLimit(response) {[m
   if (response.status === 429) {[m
     const retryAfter = response.headers.get("Retry-After") || 60;[m
[31m-    throw new Error(`⏳ Too many requests! Please wait ${retryAfter} seconds.`);[m
[32m+[m[32m    throw new Error(` Too many requests! Please wait ${retryAfter} seconds.`);[m
   }[m
   return response;[m
 }[m
[36m@@ -38,10 +38,35 @@[m [mlogin: (email, password) =>[m
     return res;[m
   }),[m
 [m
[32m+[m[32m  verifyOtp: (email, otp) =>[m
[32m+[m[32m  fetch(`${API_BASE}/auth/verify-otp`, {[m
[32m+[m[32m    method: "POST",[m
[32m+[m[32m    headers: { "Content-Type": "application/json" },[m
[32m+[m[32m    body: JSON.stringify({ email, otp }),[m
[32m+[m[32m  }).then(async (res) => {[m
[32m+[m[32m    if (!res.ok) {[m
[32m+[m[32m      if (res.status === 429) handleRateLimit(res);[m
[32m+[m[32m      const errorText = await parseError(res);[m
[32m+[m[32m      throw new Error(errorText);[m
[32m+[m[32m    }[m
[32m+[m[32m    return res;[m
[32m+[m[32m  }),[m
[32m+[m[32m    resendOtp: (email) =>[m
[32m+[m[32m    fetch(`${API_BASE}/auth/resend-otp`, {[m
[32m+[m[32m      method: "POST",[m
[32m+[m[32m      headers: { "Content-Type": "application/json" },[m
[32m+[m[32m      body: JSON.stringify({ email }),[m
[32m+[m[32m    }).then(handleRateLimit),[m
[32m+[m
   getSecrets: (token) =>[m
     fetch(`${API_BASE}/secrets`, {[m
       headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },[m
     }).then(handleRateLimit),[m
[32m+[m[41m   [m
[32m+[m[32m  revealSecret: (token, id) =>[m
[32m+[m[32m  fetch(`${API_BASE}/secrets/${id}/reveal`, {[m
[32m+[m[32m    headers: { Authorization: `Bearer ${token}` },[m
[32m+[m[32m  }).then(handleRateLimit),[m[41m [m
 [m
   addSecret: (token, name, value) =>[m
     fetch(`${API_BASE}/secrets`, {[m
[36m@@ -71,4 +96,5 @@[m [mlogin: (email, password) =>[m
     fetch(`${API_BASE}/share/${token}`).then(handleRateLimit),[m
 [m
   parseError,[m
[31m-};[m
\ No newline at end of file[m
[32m+[m[32m};[m
[41m+[m
