import { useCallback, useState } from "react";
import { PackageInfo } from "../types";
import { searchPackage, installPackage } from "../lib/dnf";
import { showToast, Toast } from "@vicinae/api";

export function useDnf() {
  const [packages, setPackages] = useState<PackageInfo[]>([]);
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (query: string) => {
    if (!query.trim()) {
      setPackages([]);
      return [];
    }

    setLoading(true);
    try {
      const results = await searchPackage(query);
      setPackages(results);
      return results;
    } catch (err) {
      if (err instanceof Error) {
        await showToast(
          Toast.Style.Failure,
          `Failed to search ${query}: ${err.message}`,
        );
      }
      setPackages([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const install = useCallback(async (packageName: string) => {
    if (!packageName.trim()) {
      await showToast(
        Toast.Style.Failure,
        "No package name provided",
      );
      return;
    }

    try {
      await installPackage(packageName);
    } catch (err) {
      if (err instanceof Error) {
        await showToast(
          Toast.Style.Failure,
          `Failed to install ${packageName}: ${err.message}`,
        );
      }
    }
  }, []);

  return { packages, loading, search, install };
}
