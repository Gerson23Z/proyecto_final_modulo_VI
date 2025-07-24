export default function Footer() {
  return (
    <footer>
      <p>&copy; 2025 Tech technology. Todos los derechos reservados.</p>
      <div className="social-links">
        <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
          <i className="fab fa-facebook-f"></i>
        </a>
        <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter/X">
          <i className="fab fa-twitter"></i>
        </a>
        <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
          <i className="fab fa-instagram"></i>
        </a>
      </div>
    </footer>
  );
}