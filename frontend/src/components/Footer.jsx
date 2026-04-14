
function Footer({text}) {
    return(
        <footer className="footer">
             <div className="footer-content">
                <p>
                    &copy; {new Date().getFullYear()} {text}
                </p>
            </div>
        </footer>
    );
}

export default Footer;
