"use client";

import { useState, useEffect, useCallback } from "react";
import { AdminTable } from "@/components/admin/AdminTable";
import { AdminForm } from "@/components/admin/AdminForm";
import { slugify } from "@/lib/slug";
import type { Nation } from "@/db/schema";

const fields = [
  { name: "name", label: "Name", required: true },
  { name: "code", label: "ISO Code", required: true, placeholder: "e.g., US, FR, GB" },
  { name: "slug", label: "URL Slug", required: true, placeholder: "e.g., united-states" },
  { name: "flagUrl", label: "Flag URL" },
];

export default function NationsAdmin() {
  const [nations, setNations] = useState<Nation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingNation, setEditingNation] = useState<Nation | null>(null);

  const fetchNations = useCallback(async () => {
    setIsLoading(true);
    const res = await fetch("/api/admin/nations");
    if (res.ok) {
      setNations(await res.json());
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchNations();
  }, [fetchNations]);

  const handleSubmit = async (values: Record<string, unknown>) => {
    const url = editingNation ? `/api/admin/nations/${editingNation.id}` : "/api/admin/nations";
    const method = editingNation ? "PUT" : "POST";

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
    setEditingNation(null);
    fetchNations();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/nations/${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchNations();
    }
  };

  const handleEdit = (nation: Nation) => {
    setEditingNation(nation);
    setShowForm(true);
  };

  const columns = [
    { key: "name", label: "Name" },
    { key: "code", label: "Code" },
    { key: "slug", label: "Slug" },
    {
      key: "flagUrl",
      label: "Flag",
      render: (n: Nation) =>
        n.flagUrl ? <img src={n.flagUrl} alt={n.name} className="h-6" /> : "-",
    },
  ];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Nations</h1>
        <button
          onClick={() => {
            setEditingNation(null);
            setShowForm(true);
          }}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Add Nation
        </button>
      </div>

      {showForm ? (
        <div className="mb-6 rounded border bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">
            {editingNation ? "Edit Nation" : "Add Nation"}
          </h2>
          <AdminForm
            fields={fields}
            initialValues={
              editingNation || {
                name: "",
                code: "",
                slug: "",
                flagUrl: "",
              }
            }
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingNation(null);
            }}
          />
          <p className="mt-2 text-sm text-gray-500">
            Tip: Type a name and the slug will be auto-generated if empty
          </p>
        </div>
      ) : null}

      <AdminTable
        data={nations}
        columns={columns}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isLoading={isLoading}
      />
    </div>
  );
}

