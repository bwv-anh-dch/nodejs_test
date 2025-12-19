import "dotenv/config";
import { SecretsManagerClient, GetSecretValueCommand } from "@aws-sdk/client-secrets-manager";
import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";
import { STSClient, GetCallerIdentityCommand } from "@aws-sdk/client-sts";

const region = process.env.AWS_REGION?.trim() || "ap-northeast-1";

// 🔐 1. Get secret from Secrets Manager
async function getSecret() {
  const client = new SecretsManagerClient({ region });
  const command = new GetSecretValueCommand({ SecretId: "anhdch-secret" });
  const response = await client.send(command);
  return JSON.parse(response.SecretString);
}

// ⚙️ 2. Get parameter from SSM Parameter Store
async function getParameter() {
  const client = new SSMClient({ region });
  const command = new GetParameterCommand({
    Name: "/anhdch/config/env",
    WithDecryption: true,
  });
  const response = await client.send(command);
  return response.Parameter.Value;
}

// Test credentials using STS
async function testCredentials() {
  try {
    const stsClient = new STSClient({ region });
    const command = new GetCallerIdentityCommand({});
    const response = await stsClient.send(command);
    console.log("✅ Credentials valid - Account:", response.Account);
    return true;
  } catch (error) {
    console.error("❌ Credential test failed:", error.message);
    return false;
  }
}

(async () => {
  try {
    console.log("🔍 Validating AWS credentials...");
    const credentialsValid = await testCredentials();
    if (!credentialsValid) {
      console.error("\n❌ Cannot proceed - credentials are invalid");
      process.exit(1);
    }
    console.log("");
    
    console.log("📦 Fetching from Secrets Manager...");
    const secret = await getSecret();
    console.log("✅ SecretsManager:", secret);
    console.log("");
    
    console.log("📦 Fetching from Parameter Store...");
    const password = await getParameter();
    console.log("✅ ParameterStore password:", password);
  } catch (error) {
    console.error("❌ Error:", error.message);
    console.error("Error Name:", error.name);
    console.error("Error Code:", error.$metadata?.httpStatusCode);
    
    if (error.name === "UnrecognizedClientException") {
      console.error("\n🔑 Issue: AWS credentials are invalid or expired");
      console.error("Solutions:");
      console.error("1. Check if your AWS Access Key ID is correct");
      console.error("2. Check if your AWS Secret Access Key is correct");
      console.error("3. Verify the IAM user still exists");
      console.error("4. Try creating new access keys in AWS Console");
    }
    
    if (error.name === "AccessDeniedException") {
      console.error("\n🚫 Issue: IAM user lacks permissions");
      console.error("Solutions:");
      console.error("1. Add 'ssm:GetParameter' permission to your IAM user");
      console.error("2. Add 'secretsmanager:GetSecretValue' permission");
    }
    
    if (error.name === "InvalidSignatureException") {
      console.error("\n🔐 Issue: AWS Secret Access Key is INCORRECT or has extra characters");
      console.error("Common causes:");
      console.error("1. ❌ Secret Key copied incorrectly (missing characters, extra spaces)");
      console.error("2. ❌ Extra whitespace/newlines in .env file");
      console.error("3. ❌ Secret Key truncated (should be ~40 characters long)");
      console.error("4. ❌ Wrong Secret Key (doesn't match Access Key ID)");
      console.error("\nSolutions:");
      console.error("1. Check your .env file - make sure there are NO spaces around the = sign");
      console.error("2. Verify Secret Key is complete (AWS shows it only once!)");
      console.error("3. Remove any quotes around values in .env");
      console.error("4. Make sure Secret Key matches the Access Key ID (they're created together)");
      console.error("5. Try creating NEW access keys in AWS Console");
      console.error("\nExample .env format (NO spaces, NO quotes):");
      console.error("AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE");
      console.error("AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY");
      console.error("AWS_REGION=ap-northeast-1");
    }
    
    if (error.name === "ParameterNotFound") {
      console.error("\n📭 Issue: Parameter doesn't exist");
      console.error("Make sure '/anhdch/config/env' exists in Parameter Store");
    }
    
    process.exit(1);
  }
})();

