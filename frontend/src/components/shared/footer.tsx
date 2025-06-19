import React from "react";
import { FaEnvelope, FaLinkedinIn, FaWhatsapp } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

export function Footer() {
  const socialLinks = [
    {
      icon: <FaEnvelope />,
      href: "https://mail.google.com/mail/?view=cm&fs=1&to=atef@kooder.dev",
      label: "Email",
      color: "hover:text-blue-400"
    },
    {
      icon: <FaLinkedinIn />,
      href: "https://www.linkedin.com/company/kooder.tech/",
      label: "LinkedIn", 
      color: "hover:text-blue-400"
    },
    {
      icon: <FaXTwitter />,
      href: "https://x.com/AhmedAtef246955",
      label: "Twitter/X",
      color: "hover:text-gray-300"
    },
    {
      icon: <FaWhatsapp />,
      href: "https://wa.me/201115039367", 
      label: "WhatsApp",
      color: "hover:text-green-400"
    }
  ];

  return (
    <footer className="mt-12 pb-1">
      <div className="flex flex-col items-center gap-4">
        {/* Social icons only */}
        <div className="flex items-center gap-5">
          {socialLinks.map((link, index) => (
            <a
              key={index}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              title={link.label}
              className={`
                inline-flex items-center justify-center
                w-8 h-8
                rounded-full
                bg-background-subtle
                text-muted-foreground
                transition-all duration-200
                hover:bg-accent
                ${link.color}
                hover:scale-105
                border border-border/50
                hover:border-border
                text-sm
              `}
            >
              {link.icon}
            </a>
          ))}
        </div>

        {/* Copyright info */}
        <div className="text-xs text-muted-foreground/70 text-center">
          © 2025 Kooder. Building the future of development.
        </div>
      </div>
    </footer>
  );
}