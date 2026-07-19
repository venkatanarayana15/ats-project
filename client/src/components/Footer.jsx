import React from 'react';
import '../styles/Footer.css';
import { FaTwitter, FaLinkedin, FaGithub, FaHeart } from 'react-icons/fa';

const Footer = () => {
    return (
        <footer className="footer-desktop">
            <div className="footer-content">
                <div className="footer-brand">
                    <h3>ATS Pro Max</h3>
                    <p>
                        Elevating careers with AI-powered resume optimization.
                    </p>
                </div>

                <div className="footer-links">
                    <h4>Quick Links</h4>
                    <ul>
                        <li><a href="#about">About Us</a></li>
                        <li><a href="#pricing">Pricing</a></li>
                        <li><a href="#blog">Blog</a></li>
                        <li><a href="#contact">Contact</a></li>
                    </ul>
                </div>

                <div className="footer-social">
                    <h4>Connect</h4>
                    <div className="social-icons">
                        <a href="#" className="social-icon"><FaTwitter /></a>
                        <a href="#" className="social-icon"><FaLinkedin /></a>
                        <a href="#" className="social-icon"><FaGithub /></a>
                    </div>
                </div>
            </div>

            <div className="footer-bottom">
                <p>Made with <FaHeart className="heart-icon" /> by Antigravity</p>
                <p>&copy; {new Date().getFullYear()} ATS Pro Max. All rights reserved.</p>
            </div>
        </footer>
    );
};

export default Footer;
