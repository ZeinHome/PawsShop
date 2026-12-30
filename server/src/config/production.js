function productionOrigins(env) {
  const origins = [env.CLIENT_ORIGIN, env.ADMIN_ORIGIN];
  for (const value of origins) {
    if (!value || !/^https:\/\/[a-z0-9.-]+(:\d+)?$/.test(value) ||
        new URL(value).origin !== value) {
      throw new Error("Set CLIENT_ORIGIN and ADMIN_ORIGIN to exact HTTPS origins without paths");
    }
  }
  if (origins[0] === origins[1]) throw new Error("Use separate storefront and admin origins");
  return origins;
}

function validateProduction(env) {
  productionOrigins(env);
  const secrets = [env.JWT_SECRET, env.JWT_REFRESH_SECRET,
    env.ADMIN_ACCESS_TOKEN_SECRET, env.ADMIN_REFRESH_TOKEN_SECRET];
  if (new Set(secrets).size !== secrets.length ||
      secrets.some((value) => !value || value.trim().length < 32 || new Set(value).size < 10)) {
    throw new Error("Set four independent randomly generated JWT secrets");
  }
  const uri = env.MONGO_URI || "";
  const local = /^mongodb:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?\//.test(uri) && !env.RENDER;
  if (!/^mongodb(\+srv)?:\/\//.test(uri) ||
      (!local && !uri.startsWith("mongodb+srv://") && !/[?&](?:ssl|tls)=true(?:&|$)/i.test(uri)) ||
      /[?&](?:(?:ssl|tls)=false|(?:tlsInsecure|tlsAllowInvalidCertificates|tlsAllowInvalidHostnames)=true)(?:&|$)/i.test(uri)) {
    throw new Error("Configure a secure MONGO_URI (Atlas SRV on Render)");
  }
}

module.exports = { productionOrigins, validateProduction };
