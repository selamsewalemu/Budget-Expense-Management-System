const Button = ({ children, onClick, type = 'button', className = '', variant = 'primary' }) => {
  return (
    <button type={type} onClick={onClick} className={`btn btn-${variant} ${className}`}>
      {children}
    </button>
  );
};

export default Button;
