"use client";

import { useState, useEffect, useCallback } from "react";
import { AdminTable } from "@/components/admin/AdminTable";
import { AdminForm } from "@/components/admin/AdminForm";
import type { Policy, Nation, PolicyCategory } from "@/db/schema";

export default function PoliciesAdmin() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [nations, setNations] = useState<Nation[]>([]);
  const [categories, setCategories] = useState<PolicyCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<Policy | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    const [policiesRes, nationsRes, categoriesRes] = await Promise.all([
      fetch("/api/admin/policies"),
      fetch("/api/admin/nations"),
      fetch("/api/admin/policy-categories"),
    ]);
    if (policiesRes.ok) setPolicies(await policiesRes.json());
    if (nationsRes.ok) setNations(await nationsRes.json());
    if (categoriesRes.ok) setCategories(await categoriesRes.json());
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const fields = [
    { name: "title", label: "Title", required: true },
    { name: "slug", label: "URL Slug", required: true, placeholder: "e.g., healthcare-reform-2024" },
    { name: "summary", label: "Summary" },
    { name: "description", label: "Description", type: "textarea" as const, required: true },
    {
      name: "nationId",
      label: "Nation",
      type: "select" as const,
      required: true,
      options: nations.map((n) => ({ value: n.id, label: n.name })),
    },
    {
      name: "categoryId",
      label: "Category",
      type: "select" as const,
      options: categories.map((c) => ({ value: c.id, label: c.name })),
    },
    {
      name: "status",
      label: "Status",
      type: "select" as const,
      options: [
        { value: "proposed", label: "Proposed" },
        { value: "active", label: "Active" },
        { value: "rejected", label: "Rejected" },
        { value: "expired", label: "Expired" },
      ],
    },
  ];

  const categoryFields = [
    { name: "name", label: "Name", required: true },
    { name: "slug", label: "URL Slug", required: true },
    { name: "description", label: "Description" },
  ];

  const handleSubmit = async (values: Record<string, unknown>) => {
    const url = editingPolicy ? `/api/admin/policies/${editingPolicy.id}` : "/api/admin/policies";
    const method = editingPolicy ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || "Failed to save");
    }

    setShowForm(false);
    setEditingPolicy(null);
    fetchData();
  };

  const handleCategorySubmit = async (values: Record<string, unknown>) => {
    const res = await fetch("/api/admin/policy-categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || "Failed to save");
    }

    setShowCategoryForm(false);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/policies/${id}`, { method: "DELETE" });
    if (res.ok) fetchData();
  };

  const handleEdit = (policy: Policy) => {
    setEditingPolicy(policy);
    setShowForm(true);
  };

  const getNationName = (nationId: string) => nations.find((n) => n.id === nationId)?.name || "-";
  const getCategoryName = (categoryId: string | null) =>
    categoryId ? categories.find((c) => c.id === categoryId)?.name || "-" : "-";

  const columns = [
    { key: "title", label: "Title" },
    { key: "slug", label: "Slug" },
    { key: "status", label: "Status" },
    { key: "nationId", label: "Nation", render: (p: Policy) => getNationName(p.nationId) },
    { key: "categoryId", label: "Category", render: (p: Policy) => getCategoryName(p.categoryId) },
    { key: "upvotes", label: "Upvotes" },
    { key: "downvotes", label: "Downvotes" },
  ];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Policies</h1>
        <div className="space-x-2">
          <button
            onClick={() => setShowCategoryForm(true)}
            className="rounded border px-4 py-2 hover:bg-gray-50"
          >
            Add Category
          </button>
          <button
            onClick={() => {
              setEditingPolicy(null);
              setShowForm(true);
            }}
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Add Policy
          </button>
        </div>
      </div>

      {showCategoryForm && (
        <div className="mb-6 rounded border bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">Add Policy Category</h2>
          <AdminForm
            fields={categoryFields}
            onSubmit={handleCategorySubmit}
            onCancel={() => setShowCategoryForm(false)}
          />
        </div>
      )}

      {showForm && (
        <div className="mb-6 rounded border bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">
            {editingPolicy ? "Edit Policy" : "Add Policy"}
          </h2>
          <AdminForm
            fields={fields}
            initialValues={editingPolicy || {}}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingPolicy(null);
            }}
          />
        </div>
      )}

      {categories.length > 0 && (
        <div className="mb-6">
          <h3 className="mb-2 text-sm font-medium text-gray-600">Categories:</h3>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <span key={cat.id} className="rounded bg-gray-100 px-2 py-1 text-sm">
                {cat.name}
              </span>
            ))}
          </div>
        </div>
      )}

      <AdminTable
        data={policies}
        columns={columns}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isLoading={isLoading}
      />
    </div>
  );
}

