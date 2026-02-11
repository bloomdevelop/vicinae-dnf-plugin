import { spawn } from "child_process";
import { runInTerminal, showToast, Toast } from "@vicinae/api";
import { parseSearchOutput } from "../utils";
import { PackageInfo } from "../types";

/**
 * Runs commands under sudo, but will use external terminal
 * @param command command to run under sudo
 */
const executeWithSudo = async (command: string[]): Promise<void> => {
  const joinedCommands = ["sudo", ...command];
  try {
    await runInTerminal(joinedCommands);
  } catch (err) {
    if (err instanceof Error) {
      showToast(
        Toast.Style.Failure,
        `Failed to run in the following command "${joinedCommands}": ${err.message}`,
      );
    }
  }
};

export async function searchPackage(query: string): Promise<PackageInfo[]> {
  return peformDnfSearch(query);
}

/**
 * Searches from the query using spawn for better handling of large outputs.
 * @param query
 */
async function peformDnfSearch(query: string): Promise<PackageInfo[]> {
  return new Promise((resolve, reject) => {
    console.log(`Starting search for: ${query}`);
    const args = ["search", "-q", query];
    console.log(`Running: dnf ${args.join(" ")}`);

    const dnfProcess = spawn("dnf", args);

    let stdout = "";
    let stderr = "";

    dnfProcess.stdout.on("data", (data) => {
      const chunk = data.toString();
      console.log(`stdout chunk received: ${chunk.length} chars`);
      stdout += chunk;
    });

    dnfProcess.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    dnfProcess.on("close", (code) => {
      console.log(`Process closed with code: ${code}`);
      console.log(`stdout length: ${stdout.length}`);
      console.log(`stderr: ${stderr}`);

      if (code !== 0) {
        showToast(
          Toast.Style.Failure,
          `Failed to search: ${stderr || "Unknown error"}`,
        );
        resolve([]);
        return;
      }

      // Debug: Show first 500 chars of output
      console.log("First 500 chars of stdout:");
      console.log(stdout.substring(0, 500));

      const cleanedPackageList = parseSearchOutput(stdout);
      console.log(`Found ${cleanedPackageList.length} packages`);
      resolve(cleanedPackageList);
    });

    dnfProcess.on("error", (err) => {
      showToast(Toast.Style.Failure, `Failed to search: ${err.message}`);
      resolve([]);
    });
  });
}

/**
 * NOTE: It must be run via terminal instead of using child_process since it requires sudo
 * @param packageName Package name (I think it can be multiple??)
 */
export async function installPackage(packageName: string): Promise<void> {
  return performDnfInstall(packageName);
}

async function performDnfInstall(packageName: string): Promise<void> {
  const toast = await showToast(
    Toast.Style.Animated,
    `Launching terminal to install ${packageName}...`,
  );
  try {
    const installCommand = ["dnf", "install", "-y", packageName];
    await executeWithSudo(installCommand);

    toast.style = Toast.Style.Success;
    toast.message = `Successfully launched terminal!`;
  } catch (err) {
    if (err instanceof Error) {
      await showToast(
        Toast.Style.Failure,
        `Failed to install ${packageName}: ${err.message}`,
      );
    }
  }
}
