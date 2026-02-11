import { Action, ActionPanel, Icon, List } from "@vicinae/api";
import { useDnf } from "./hooks/useDnf";

export default function SearchDnfView() {
  const { packages, loading, search, install } = useDnf();

  console.log(
    `SearchDnfView render - packages: ${packages.length}, loading: ${loading}`,
  );

  const handleSearch = (text: string) => {
    console.log(`onSearchTextChange called with: "${text}"`);
    search(text);
  };

  return (
    <List
      isLoading={loading}
      searchBarPlaceholder="Search Packages..."
      onSearchTextChange={handleSearch}
      throttle
      isShowingDetail
    >
      {packages.length === 0 ? (
        <List.EmptyView
          icon={Icon.Box}
          title={loading ? "Searching..." : "No Packages Found"}
          description={
            loading
              ? "Searching for packages..."
              : "Type a query to search for packages."
          }
          actions={
            <ActionPanel>
              <Action
                title="Search"
                icon={Icon.ArrowClockwise}
                onAction={() => {}}
              />
            </ActionPanel>
          }
        />
      ) : (
        <List.Section title={`Packages (${packages.length})`}>
          {packages.map((packageItem) => (
            <List.Item
              key={`${packageItem.name}-${packageItem.architecture}`}
              title={`${packageItem.name}`}
              subtitle={packageItem.architecture}
              icon={Icon.Box}
              detail={
                <List.Item.Detail
                  markdown={packageItem.description}
                  metadata={
                    <List.Item.Detail.Metadata>
                      <List.Item.Detail.Metadata.Label
                        title="Name"
                        text={packageItem.name}
                      />
                      <List.Item.Detail.Metadata.Label
                        title="Architecture"
                        text={packageItem.architecture}
                      />
                    </List.Item.Detail.Metadata>
                  }
                />
              }
              actions={
                <ActionPanel>
                  <Action
                    icon={Icon.ArrowClockwise}
                    title={`Install "${packageItem.name}"`}
                    onAction={() => install(packageItem.name)}
                  />
                </ActionPanel>
              }
            />
          ))}
        </List.Section>
      )}
    </List>
  );
}
