import { PackageInfo } from "./types";

/**
 * Converts search output from dnf into a nice list
 * @param text search output to turn into
 */
export function parseSearchOutput(text: string): PackageInfo[] {
  const packages: PackageInfo[] = [];
  const lines = text.split("\n").map((line) => line.trim());

  console.log(`parseSearchOutput: processing ${lines.length} lines`);

  for (const line of lines.slice(0, 5)) {
    console.log(`Sample line: "${line}"`);
  }

  for (const line of lines) {
    // Never check for headers or empty strings
    if (!line || line.startsWith("Matched fields:")) continue;

    // Regex for matching packages
    // Expects: package_name.arch<TAB or spaces>description
    const matchedLine = line.match(/^(.+?)\.([^\s]+)\s+(.+)$/);

    // When matched, turn the matchedLine into a nice information about package then push the packages array
    if (matchedLine) {
      packages.push({
        name: matchedLine[1],
        architecture: matchedLine[2],
        description: matchedLine[3],
      });
    }
  }

  console.log(`parseSearchOutput: found ${packages.length} packages`);
  // Returns packages array
  return packages;
}
