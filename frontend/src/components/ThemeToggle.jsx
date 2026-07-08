export default function ThemeToggle({ theme, onToggle }) {
  return (
    <div className="theme-toggle-wrapper">
      <span className="theme-icon">{theme === 'dark' ? '🌙' : '☀️'}</span>
      <button
        className="theme-toggle"
        onClick={onToggle}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      />
    </div>
  )
}
