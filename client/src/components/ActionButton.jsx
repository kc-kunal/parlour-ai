// Icon aur text label ke saath reusable 48px minimum tap target button

export default function ActionButton({
  icon: Icon,
  label,
  onClick,
  type = 'button',
  variant = 'primary',
  disabled = false,
  className = '',
}) {
  // Variant ke hisaab se button ka color theme chunte hain
  const variantClasses = {
    primary: 'bg-primary text-white hover:opacity-95 shadow-soft',
    soft: 'bg-primary-light text-primary hover:bg-pink-100',
    outline: 'bg-white text-text border border-pink-100 shadow-soft hover:bg-primary-light/40',
    success: 'bg-success text-white shadow-soft hover:opacity-95',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`min-h-[48px] px-4 py-3 rounded-2xl font-medium text-sm flex items-center justify-center gap-2 transition active:scale-[0.98] disabled:opacity-50 ${variantClasses[variant]} ${className}`}
    >
      {Icon && <Icon aria-hidden="true" className="w-5 h-5 shrink-0" />}
      <span>{label}</span>
    </button>
  );
}
