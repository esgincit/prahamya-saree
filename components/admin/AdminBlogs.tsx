"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Eye, EyeOff, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { cn, formatDate, slugify } from "@/lib/format";
import type { BlogPost } from "@/lib/types";
import { EmptyState, Modal, PageHeading, Spinner, Toast } from "./shared";
import { SingleImageUploader } from "./ImageUploader";

interface FormState {
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  author: string;
  read_time: string;
  cover_image: string;
  content: string;
  is_published: boolean;
  published_date: string;
}

const today = () => new Date().toISOString().slice(0, 10);
const EMPTY: FormState = {
  title: "", slug: "", excerpt: "", category: "Style Guide", author: "Prahamya Journal", read_time: "5 min read",
  cover_image: "", content: "", is_published: true, published_date: today(),
};

export function AdminBlogs() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [toastTone, setToastTone] = useState<"success" | "error">("success");

  const notify = (msg: string, tone: "success" | "error" = "success") => {
    setToast(msg);
    setToastTone(tone);
    window.setTimeout(() => setToast(null), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/blogs", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) setPosts(data.posts ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...EMPTY, published_date: today() });
    setSlugTouched(false);
    setError(null);
    setOpen(true);
  };

  const openEdit = (p: BlogPost) => {
    setEditing(p);
    setForm({
      title: p.title, slug: p.slug, excerpt: p.excerpt, category: p.category, author: p.author, read_time: p.read_time,
      cover_image: p.cover_image, content: p.content, is_published: p.is_published,
      published_date: p.published_at ? new Date(p.published_at).toISOString().slice(0, 10) : today(),
    });
    setSlugTouched(true);
    setError(null);
    setOpen(true);
  };

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (key === "title" && !slugTouched) next.slug = slugify(String(value));
      return next;
    });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Title is required.");
    if (!form.cover_image) return setError("Please upload a cover image for the article.");
    if (!form.content.trim()) return setError("Write some content for the article.");
    setSaving(true);
    setError(null);
    const payload = {
      ...(editing ? { id: editing.id } : {}),
      title: form.title.trim(),
      slug: form.slug.trim() || slugify(form.title),
      excerpt: form.excerpt.trim(),
      category: form.category.trim() || "Journal",
      author: form.author.trim() || "Prahamya Journal",
      read_time: form.read_time.trim() || "5 min read",
      cover_image: form.cover_image.trim(),
      content: form.content,
      is_published: form.is_published,
      published_at: new Date(`${form.published_date || today()}T09:00:00.000Z`).toISOString(),
    };
    try {
      const res = await fetch("/api/admin/blogs", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save the article.");
        setSaving(false);
        return;
      }
      setOpen(false);
      notify(editing ? `Updated “${data.post.title}”.` : `“${data.post.title}” published to the Journal.`);
      await load();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (p: BlogPost) => {
    const res = await fetch("/api/admin/blogs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: p.id, is_published: !p.is_published }),
    });
    const data = await res.json();
    if (res.ok) {
      setPosts((prev) => prev.map((x) => (x.id === p.id ? data.post : x)));
      notify(data.post.is_published ? `“${p.title}” is now live.` : `“${p.title}” moved to drafts.`);
    } else notify(data.error || "Could not update article.", "error");
  };

  const remove = async (p: BlogPost) => {
    if (!window.confirm(`Delete “${p.title}” permanently?`)) return;
    const res = await fetch(`/api/admin/blogs?id=${p.id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      setPosts((prev) => prev.filter((x) => x.id !== p.id));
      notify("Article deleted.");
    } else notify(data.error || "Could not delete article.", "error");
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter((p) => [p.title, p.category, p.author, p.slug].join(" ").toLowerCase().includes(q));
  }, [posts, query]);

  return (
    <div>
      <PageHeading
        title="The Journal"
        subtitle="Write and publish stories, styling guides and care rituals. Published articles appear instantly."
        actions={
          <button type="button" onClick={openAdd} className="btn btn-wine !px-5 !py-2.5 !text-[10.5px]">
            <Plus size={14} /> Write Article
          </button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-[320px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, category, author…" className="admin-input !pl-9" />
        </div>
        <p className="text-[12px] text-muted"><span className="font-medium text-ink">{posts.filter((p) => p.is_published).length}</span> published · {posts.filter((p) => !p.is_published).length} drafts</p>
      </div>

      <div className="admin-card overflow-hidden">
        {loading ? (
          <Spinner label="Loading journal…" />
        ) : filtered.length === 0 ? (
          <EmptyState title="No articles yet" text="Share the stories behind your weaves — your first journal entry is a click away." action={<button type="button" onClick={openAdd} className="btn btn-wine !py-2.5"><Plus size={14} /> Write Article</button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table w-full min-w-[880px]">
              <thead>
                <tr><th>Article</th><th>Category</th><th>Author</th><th>Publish date</th><th>Visibility</th><th className="text-right">Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="relative h-[52px] w-[72px] shrink-0 overflow-hidden rounded-sm bg-sand">
                          {p.cover_image && <Image src={p.cover_image} alt={p.title} fill sizes="72px" className="object-cover" />}
                        </div>
                        <div className="min-w-0 max-w-[340px]">
                          <p className="font-display text-[19px] leading-tight text-ink">{p.title}</p>
                          <p className="mt-0.5 font-mono text-[10.5px] text-muted">/blogs/{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td><span className="rounded-full bg-[#f4ecdf] px-2.5 py-1 text-[10.5px] font-medium text-[#7c5b22]">{p.category}</span></td>
                    <td className="text-[12.5px] text-[#5e4c48]">{p.author}</td>
                    <td className="whitespace-nowrap text-[12px] text-muted">{formatDate(p.published_at)} · {p.read_time}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => void togglePublish(p)}
                        className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors", p.is_published ? "bg-[#e9f3ec] text-forest hover:bg-[#d8eade]" : "bg-[#f1e8e8] text-[#8a4a4a] hover:bg-[#eadada]")}
                        title={p.is_published ? "Click to unpublish" : "Click to publish"}
                      >
                        {p.is_published ? <Eye size={11} /> : <EyeOff size={11} />} {p.is_published ? "Published" : "Draft"}
                      </button>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <button type="button" onClick={() => openEdit(p)} className="flex h-8 items-center gap-1.5 rounded-sm border border-[#e2d7c7] px-3 text-[10.5px] font-medium uppercase tracking-[0.08em] text-wine transition-colors hover:border-wine hover:bg-wine hover:text-gold-pale"><Pencil size={12} /> Edit</button>
                        <button type="button" onClick={() => void remove(p)} className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#e2d7c7] text-[#9b4a4a] transition-colors hover:border-[#b34747] hover:bg-[#fbf1f1]" aria-label={`Delete ${p.title}`}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => !saving && setOpen(false)}
        title={editing ? "Edit Article" : "Write a Journal Article"}
        subtitle="Content supports simple markdown: ## headings, > quotes, - bullet lists, **bold**, [links](/shop)."
        width="2xl"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} disabled={saving} className="rounded-sm border border-[#e2d7c7] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#6c5a56] hover:border-wine hover:text-wine">Cancel</button>
            <button type="submit" form="blog-form" disabled={saving} className="btn btn-wine !px-6 !py-2.5 !text-[10.5px]">{saving ? "Saving…" : form.is_published ? "Save & Publish" : "Save Draft"}</button>
          </>
        }
      >
        <form id="blog-form" onSubmit={submit} className="space-y-4" noValidate>
          {error && <p className="rounded-sm border border-[#eccaca] bg-[#fbf1f1] px-4 py-2.5 text-[12.5px] text-[#8f2c2c]">{error}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="admin-label" htmlFor="bf-title">Title *</label>
              <input id="bf-title" className="admin-input" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Six Sarees Every Trousseau Needs" />
            </div>
            <div>
              <label className="admin-label" htmlFor="bf-slug">URL slug *</label>
              <input id="bf-slug" className="admin-input" value={form.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value); }} />
            </div>
            <div>
              <label className="admin-label" htmlFor="bf-cat">Category</label>
              <input id="bf-cat" className="admin-input" list="blog-cats" value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="Heritage, Style Guide, Bridal, Care…" />
              <datalist id="blog-cats">{["Heritage", "Style Guide", "Craft", "Bridal", "Care", "Gifting"].map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <div>
              <label className="admin-label" htmlFor="bf-author">Author</label>
              <input id="bf-author" className="admin-input" value={form.author} onChange={(e) => set("author", e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="admin-label" htmlFor="bf-read">Read time</label>
                <input id="bf-read" className="admin-input" value={form.read_time} onChange={(e) => set("read_time", e.target.value)} placeholder="5 min read" />
              </div>
              <div>
                <label className="admin-label" htmlFor="bf-date">Publish date</label>
                <input id="bf-date" type="date" className="admin-input" value={form.published_date} onChange={(e) => set("published_date", e.target.value)} />
              </div>
            </div>
            <div className="sm:col-span-2">
              <SingleImageUploader label="Cover image *" value={form.cover_image} onChange={(url) => set("cover_image", url)} folder="journal" hint="Shown on journal cards, the article header and related stories · landscape images (16:10 or 4:3) look best · up to 10 MB" />
            </div>
            <div className="sm:col-span-2">
              <label className="admin-label" htmlFor="bf-excerpt">Excerpt (shown on cards &amp; search results)</label>
              <textarea id="bf-excerpt" rows={2} className="admin-input resize-y" value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} placeholder="A short, inviting summary of the story…" />
            </div>
            <div className="sm:col-span-2">
              <label className="admin-label" htmlFor="bf-content">Article content *</label>
              <textarea id="bf-content" rows={15} className="admin-input resize-y font-mono !text-[12.5px] !leading-relaxed" value={form.content} onChange={(e) => set("content", e.target.value)} placeholder={"Start with a captivating paragraph…\n\n## A section heading\n\nMore thoughts here.\n\n> A beautiful pull quote.\n\n- A point\n- Another point"} />
            </div>
            <div className="sm:col-span-2">
              <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] text-ink">
                <input type="checkbox" checked={form.is_published} onChange={(e) => set("is_published", e.target.checked)} className="h-4 w-4 accent-[#4b0f20]" />
                Publish to the Journal immediately
              </label>
            </div>
          </div>
        </form>
      </Modal>

      <Toast message={toast} tone={toastTone} />
    </div>
  );
}
