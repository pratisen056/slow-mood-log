import { NavLink } from "./NavLink";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { Menu, X, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useTheme } from "./ThemeProvider";

const Header = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <header className="bg-background border-b border-border sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl sm:text-2xl font-bold text-brand">Slowpoke</h1>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-6">
            {user ? (
              <>
                <NavLink
                  to="/"
                  className="text-sm lg:text-base text-foreground hover:text-brand transition-colors font-medium"
                  activeClassName="text-brand"
                >
                  Today
                </NavLink>
                <NavLink
                  to="/calendar"
                  className="text-sm lg:text-base text-foreground hover:text-brand transition-colors font-medium"
                  activeClassName="text-brand"
                >
                  Calendar
                </NavLink>
                <NavLink
                  to="/analytics"
                  className="text-sm lg:text-base text-foreground hover:text-brand transition-colors font-medium"
                  activeClassName="text-brand"
                >
                  Analytics
                </NavLink>
                <NavLink
                  to="/journal"
                  className="text-sm lg:text-base text-foreground hover:text-brand transition-colors font-medium"
                  activeClassName="text-brand"
                >
                  Journal
                </NavLink>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  className="transition-transform hover:scale-110"
                >
                  {theme === "dark" ? (
                    <Sun className="h-5 w-5 transition-transform rotate-0 scale-100" />
                  ) : (
                    <Moon className="h-5 w-5 transition-transform rotate-0 scale-100" />
                  )}
                  <span className="sr-only">Toggle theme</span>
                </Button>
                <Button variant="outline" onClick={signOut} size="sm">
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  className="transition-transform hover:scale-110"
                >
                  {theme === "dark" ? (
                    <Sun className="h-5 w-5" />
                  ) : (
                    <Moon className="h-5 w-5" />
                  )}
                  <span className="sr-only">Toggle theme</span>
                </Button>
                <Button onClick={() => navigate("/auth")} size="sm">
                  Login
                </Button>
              </>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="transition-transform hover:scale-110"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
              <span className="sr-only">Toggle theme</span>
            </Button>
            {user && (
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        {user && mobileMenuOpen && (
          <nav className="md:hidden mt-4 pb-4 flex flex-col gap-3 border-t border-border pt-4 animate-slide-up">
            <NavLink
              to="/"
              className="text-base text-foreground hover:text-brand transition-colors font-medium py-2"
              activeClassName="text-brand"
              onClick={() => setMobileMenuOpen(false)}
            >
              Today
            </NavLink>
            <NavLink
              to="/calendar"
              className="text-base text-foreground hover:text-brand transition-colors font-medium py-2"
              activeClassName="text-brand"
              onClick={() => setMobileMenuOpen(false)}
            >
              Calendar
            </NavLink>
            <NavLink
              to="/analytics"
              className="text-base text-foreground hover:text-brand transition-colors font-medium py-2"
              activeClassName="text-brand"
              onClick={() => setMobileMenuOpen(false)}
            >
              Analytics
            </NavLink>
            <NavLink
              to="/journal"
              className="text-base text-foreground hover:text-brand transition-colors font-medium py-2"
              activeClassName="text-brand"
              onClick={() => setMobileMenuOpen(false)}
            >
              Journal
            </NavLink>
            <Button 
              variant="outline" 
              onClick={() => {
                signOut();
                setMobileMenuOpen(false);
              }} 
              className="w-full mt-2"
            >
              Logout
            </Button>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
