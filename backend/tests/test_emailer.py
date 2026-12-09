import json

from app import emailer
from app.config import settings


class _FakeResponse:
    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False

    def read(self):
        return b'{"messageId":"<1@brevo>"}'


def test_brevo_used_when_key_set(monkeypatch):
    sent = []
    monkeypatch.setattr(settings, "brevo_api_key", "test-key")
    monkeypatch.setattr(settings, "smtp_from_email", "owner@example.com")
    monkeypatch.setattr(emailer.urllib.request, "urlopen", lambda request, timeout: sent.append(request) or _FakeResponse())
    monkeypatch.setattr(emailer.smtplib, "SMTP", lambda *a, **k: (_ for _ in ()).throw(AssertionError("SMTP must not be used")))

    emailer.send_verification_email("ram@example.com", "Ram", "TOKEN123")

    assert len(sent) == 1
    request = sent[0]
    assert request.full_url == emailer.BREVO_URL
    assert request.get_header("Api-key") == "test-key"
    body = json.loads(request.data)
    assert body["sender"] == {"name": settings.smtp_from_name, "email": "owner@example.com"}
    assert body["to"] == [{"email": "ram@example.com"}]
    assert "verify-email?token=TOKEN123" in body["htmlContent"]
    assert "verify-email?token=TOKEN123" in body["textContent"]  # text-only mail apps still get the link


def test_brevo_failure_is_logged_not_raised(monkeypatch, caplog):
    def fail(request, timeout):
        raise OSError("network down")

    monkeypatch.setattr(settings, "brevo_api_key", "test-key")
    monkeypatch.setattr(emailer.urllib.request, "urlopen", fail)
    emailer.send_verification_email("ram@example.com", "Ram", "TOKEN123")  # must not raise inside a background task
    assert "Brevo email to ram@example.com failed" in caplog.text
    assert "test-key" not in caplog.text
