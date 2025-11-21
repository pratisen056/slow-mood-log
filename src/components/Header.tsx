import { NavLink } from "./NavLink";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="bg-background border-b border-border">
      <div className="max-w-4xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-brand">Slowpoke</h1>
          <nav className="flex items-center gap-6">
            {user ? (
              <>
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
                <NavLink
                  to="/analytics"
                  className="text-foreground hover:text-brand transition-colors font-medium"
                  activeClassName="text-brand"
                >
                  Analytics
                </NavLink>
                <Button variant="outline" onClick={signOut} size="sm">
                  Logout
                </Button>
              </>
            ) : (
              <Button onClick={() => navigate("/auth")} size="sm">
                Login
              </Button>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
