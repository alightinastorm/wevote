"use client";

import { useState, useEffect, useCallback } from "react";
import { AdminTable } from "@/components/admin/AdminTable";
import { AdminForm } from "@/components/admin/AdminForm";
import type { Party, Nation } from "@/db/schema";

export default function PartiesAdmin() {
  const [parties, setParties] = useState<Party[]>([]);
  const [nations, setNations] = useState<Nation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingParty, setEditingParty] = useState<Party | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    const [partiesRes, nationsRes] = await Promise.all([
      fetch("/api/admin/parties"),
      fetch("/api/admin/nations"),
    ]);
    if (partiesRes.ok) setParties(await partiesRes.json());
    if (nationsRes.ok) setNations(await nationsRes.json());
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const fields = [
    { name: "name", label: "Name", required: true },
    { name: "slug", label: "URL Slug", required: true, placeholder: "e.g., republican-party" },
    { name: "abbreviation", label: "Abbreviation", placeholder: "e.g., GOP" },
    {
      name: "nationId",
      label: "Nation",
      type: "select" as const,
      required: true,
      options: nations.map((n) => ({ value: n.id, label: n.name })),
    },
    { name: "description", label: "Description", type: "textarea" as const },
    { name: "color", label: "Color", placeholder: "#FF0000" },
    { name: "logoUrl", label: "Logo URL" },
  ];

  const handleSubmit = async (values: Record<string, unknown>) => {
    const url = editingParty ? `/api/admin/parties/${editingParty.id}` : "/api/admin/parties";
    const method = editingParty ? "PUT" : "POST";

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
    setEditingParty(null);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/parties/${id}`, { method: "DELETE" });
    if (res.ok) fetchData();
  };

  const handleEdit = (party: Party) => {
    setEditingParty(party);
    setShowForm(true);
  };

  const getNationName = (nationId: string) => {
    return nations.find((n) => n.id === nationId)?.name || "-";
  };

  const columns = [
    { key: "name", label: "Name" },
    { key: "slug", label: "Slug" },
    { key: "abbreviation", label: "Abbr" },
    { key: "nationId", label: "Nation", render: (p: Party) => getNationName(p.nationId) },
    {
      key: "color",
      label: "Color",
      render: (p: Party) =>
        p.color ? (
          <span
            className="inline-block h-4 w-4 rounded"
            style={{ backgroundColor: p.color }}
          />
        ) : (
          "-"
        ),
    },
    { key: "upvotes", label: "Upvotes" },
    { key: "downvotes", label: "Downvotes" },
  ];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Parties</h1>
        <button
          onClick={() => {
            setEditingParty(null);
            setShowForm(true);
          }}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Add Party
        </button>
      </div>

      {showForm && (
        <div className="mb-6 rounded border bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">
            {editingParty ? "Edit Party" : "Add Party"}
          </h2>
          <AdminForm
            fields={fields}
            initialValues={editingParty || {}}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingParty(null);
            }}
          />
        </div>
      )}

      <AdminTable
        data={parties}
        columns={columns}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isLoading={isLoading}
      />
    </div>
  );
}

