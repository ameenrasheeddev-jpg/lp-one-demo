"""Optional email to the owner when a new lead arrives. Runs after the response is sent."""

import logging
import smtplib
from email.message import EmailMessage

from .config import Settings
from .models import Lead

log = logging.getLogger("lpone.notify")


def send_new_lead_email(lead: Lead, settings: Settings) -> None:
    if not (settings.smtp_host and settings.notify_list):
        return
    lines = [
        f"New {lead.type} from the LP One website",
        "",
        f"Name:    {lead.name}",
        f"Phone:   {lead.phone}",
        f"Email:   {lead.email or '-'}",
        f"Company: {lead.company or '-'}",
        f"Space:   {lead.space or '-'}",
        f"Date:    {lead.visit_date or '-'}  {lead.visit_time or ''}",
        f"People:  {lead.people or '-'}",
        f"Ref:     {lead.ref or '-'}",
        "",
        lead.message or "",
        "",
        f"Open the dashboard: {settings.dashboard_url}",
    ]
    msg = EmailMessage()
    msg["Subject"] = f"LP One lead: {lead.type} - {lead.name}"
    msg["From"] = settings.smtp_from or settings.smtp_user
    msg["To"] = ", ".join(settings.notify_list)
    msg.set_content("\n".join(lines))
    try:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as smtp:
            smtp.starttls()
            if settings.smtp_user:
                smtp.login(settings.smtp_user, settings.smtp_password)
            smtp.send_message(msg)
    except Exception:  # the lead is already saved; a mail problem must not lose it
        log.exception("Could not email lead %s", lead.id)
