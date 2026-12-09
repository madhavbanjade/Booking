from app.website import default_website


def test_website_content_permissions(client, customer_client):
    payload = {"revision": 0, "content": default_website().model_dump(mode="json")}
    assert client.get("/website/content").status_code == 200
    assert customer_client.get("/admin/website-content").status_code == 403
    assert customer_client.put("/admin/website-content", json=payload).status_code == 403
    client.post("/auth/logout")
    assert client.put("/admin/website-content", json=payload).status_code == 401


def test_website_edits_publish_and_stale_revisions_cannot_overwrite(admin_client):
    snapshot = admin_client.get("/admin/website-content").json()
    assert snapshot["revision"] == 0
    snapshot["content"]["team"][0]["role"] = "Lead builder"
    hidden = snapshot["content"]["projects"][0]["id"]
    snapshot["content"]["projects"][0]["visible"] = False

    saved = admin_client.put("/admin/website-content", json=snapshot)
    assert saved.status_code == 200
    assert saved.json()["revision"] == 1
    public = admin_client.get("/website/content").json()
    assert public["team"][0]["role"] == "Lead builder"
    assert hidden not in {project["id"] for project in public["projects"]}
    assert admin_client.get("/admin/website-content").json()["content"]["projects"][0]["visible"] is False

    next_revision = saved.json()
    next_revision["content"]["sections"]["home_hero"]["title"] = "Updated home"
    assert admin_client.put("/admin/website-content", json=next_revision).json()["revision"] == 2
    assert admin_client.put("/admin/website-content", json=snapshot).status_code == 409
    assert admin_client.put("/admin/website-content", json=next_revision).status_code == 409
    assert admin_client.get("/website/content").json()["sections"]["home_hero"]["title"] == "Updated home"


def test_website_rejects_invalid_media_without_saving(admin_client):
    snapshot = admin_client.get("/admin/website-content").json()
    snapshot["content"]["team"][0]["image"] = "//example.com/unverified.webp"
    assert admin_client.put("/admin/website-content", json=snapshot).status_code == 422
    assert admin_client.get("/admin/website-content").json()["revision"] == 0


def test_website_service_detail_preserves_existing_catalog_contract(admin_client):
    payload = {
        "title": "Roof repairs",
        "description": "Reliable roof repair and restoration.",
        "slug": "roof-repairs",
        "category": "Roofing",
        "detail": "A separate website description.",
        "featured": True,
        "featured_order": 1,
    }
    created = admin_client.post("/admin/services", json=payload)
    assert created.status_code == 201
    service_id = created.json()["id"]
    assert admin_client.get(f"/website/services/{service_id}").json()["detail"] == payload["detail"]
    assert admin_client.get("/website/services/roof-repairs").json()["featured_order"] == 1
    assert "slug" not in admin_client.get(f"/services/{service_id}").json()
    assert admin_client.post("/admin/services", json=payload).status_code == 409

    cleared = admin_client.patch(f"/admin/services/{service_id}", json={"featured_order": None})
    assert cleared.status_code == 200
    assert cleared.json()["featured"] is True
    assert cleared.json()["featured_order"] is None
    assert admin_client.patch(f"/admin/services/{service_id}", json={"is_active": False}).status_code == 200
    assert admin_client.get("/website/services").json() == []
    assert admin_client.get("/website/services/roof-repairs").status_code == 404


def test_contact_form_and_inquiry_management(client, db):
    from tests.conftest import login, make_user

    payload = {"name": "Preview Customer", "email": "preview@example.com", "message": "I would like to discuss an extension."}
    assert client.post("/website/contact", json={**payload, "message": " "}).status_code == 422
    assert client.post("/website/contact", json=payload).status_code == 201
    assert client.get("/admin/website-inquiries").status_code == 401

    make_user(db, "customer@example.com")
    login(client, "customer@example.com")
    assert client.get("/admin/website-inquiries").status_code == 403
    make_user(db, "owner@example.com", role="admin")
    login(client, "owner@example.com")

    page = client.get("/admin/website-inquiries?page_size=1").json()
    assert page["total"] == 1
    inquiry = page["items"][0]
    assert inquiry["message"] == payload["message"]
    assert inquiry["is_resolved"] is False
    assert client.patch(f"/admin/website-inquiries/{inquiry['id']}", json={"is_resolved": True}).json()["is_resolved"] is True
    assert client.get("/admin/website-inquiries?resolved=false").json()["total"] == 0
    assert client.get("/admin/website-inquiries?resolved=true").json()["total"] == 1


def test_admin_settings_stay_private_and_validate(client, db):
    from tests.conftest import login, make_user

    make_user(db, "owner@example.com", role="admin")
    login(client, "owner@example.com")
    snapshot = client.get("/admin/website-content").json()
    assert snapshot["content"]["admin"]["time_zone"] == "Australia/Melbourne"
    assert "admin" not in client.get("/website/content").json()

    content = snapshot["content"]
    bad = {**content, "admin": {"time_zone": "Mars/Base", "logo_url": None}}
    assert client.put("/admin/website-content", json={"revision": snapshot["revision"], "content": bad}).status_code == 422
    good = {**content, "admin": {"time_zone": "Asia/Kathmandu", "logo_url": "https://res.cloudinary.com/demo/logo.png"}}
    saved = client.put("/admin/website-content", json={"revision": snapshot["revision"], "content": good})
    assert saved.status_code == 200
    assert saved.json()["content"]["admin"]["time_zone"] == "Asia/Kathmandu"
