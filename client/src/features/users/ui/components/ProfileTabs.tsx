import { Grid3x3, LayoutGrid } from "lucide-react";

export type ProfileTab = "pins" | "boards";

interface ProfileTabsProps {
  activeTab: ProfileTab;
  onChange: (tab: ProfileTab) => void;
}

const tabs: { id: ProfileTab; label: string; icon: typeof Grid3x3 }[] = [
  { id: "pins", label: "Pins", icon: Grid3x3 },
  { id: "boards", label: "Boards", icon: LayoutGrid },
];

const ProfileTabs = ({ activeTab, onChange }: ProfileTabsProps) => {
  return (
    <div
      role="tablist"
      aria-label="Profile sections"
      className="mt-6 flex items-center gap-2 border-b border-border pb-4"
    >
      {tabs.map(({ id, label, icon: Icon }) => {
        const selected = activeTab === id;

        return (
          <button
            key={id}
            id={`profile-tab-${id}`}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={`profile-panel-${id}`}
            onClick={() => onChange(id)}
            className={`inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] border px-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-150 ${
              selected
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-muted-foreground hover:border-foreground hover:text-foreground"
            }`}
          >
            <Icon size={15} strokeWidth={1.9} aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </div>
  );
};

export default ProfileTabs;
