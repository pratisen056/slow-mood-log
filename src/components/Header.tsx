import { NavLink } from "./NavLink";

const Header = () => {
  return (
    <header className="bg-background border-b border-border">
      <div className="max-w-4xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-brand">Slowpoke</h1>
          <nav className="flex gap-8">
            <NavLink
              to="/"
              className="text-foreground hover:text-brand transition-colors font-medium"
              activeClassName="text-brand"
            >
              Today
            </NavLink>
            <NavLink
              to="/calendar"
              className="text-foreground hover:text-brand transition-colors font-medium"
              activeClassName="text-brand"
            >
              Calendar
            </NavLink>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
