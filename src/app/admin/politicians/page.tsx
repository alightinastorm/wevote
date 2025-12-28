"use client";

import { useState, useEffect, useCallback } from "react";
import { AdminTable } from "@/components/admin/AdminTable";
import { AdminForm } from "@/components/admin/AdminForm";
import type { Politician, Nation, Party } from "@/db/schema";

export default function PoliticiansAdmin() {
  const [politicians, setPoliticians] = useState<Politician[]>([]);
  const [nations, setNations] = useState<Nation[]>([]);
  const [parties, setParties] = useState<Party[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPolitician, setEditingPolitician] = useState<Politician | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    const [politiciansRes, nationsRes, partiesRes] = await Promise.all([
      fetch("/api/admin/politicians"),
      fetch("/api/admin/nations"),
      fetch("/api/admin/parties"),
    ]);
    if (politiciansRes.ok) setPoliticians(await politiciansRes.json());
    if (nationsRes.ok) setNations(await nationsRes.json());
    if (partiesRes.ok) setParties(await partiesRes.json());
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const fields = [
    { name: "name", label: "Name", required: true },
    { name: "slug", label: "URL Slug", required: true, placeholder: "e.g., donald-trump" },
    { name: "title", label: "Title", placeholder: "e.g., Senator, Representative" },
    {
      name: "nationId",
      label: "Nation",
      type: "select" as const,
      required: true,
      options: nations.map((n) => ({ value: n.id, label: n.name })),
    },
    {
      name: "partyId",
      label: "Party",
      type: "select" as const,
      options: parties.map((p) => ({ value: p.id, label: p.name })),
    },
    { name: "bio", label: "Biography", type: "textarea" as const },
    { name: "birthDate", label: "Birth Date", type: "date" as const },
    { name: "imageUrl", label: "Image URL" },
  ];

  const handleSubmit = async (values: Record<string, unknown>) => {
    const url = editingPolitician
      ? `/api/admin/politicians/${editingPolitician.id}`
      : "/api/admin/politicians";
    const method = editingPolitician ? "PUT" : "POST";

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
    setEditingPolitician(null);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/politicians/${id}`, { method: "DELETE" });
    if (res.ok) fetchData();
  };

  const handleEdit = (politician: Politician) => {
    setEditingPolitician(politician);
    setShowForm(true);
  };

  const getNationName = (nationId: string) => nations.find((n) => n.id === nationId)?.name || "-";
  const getPartyName = (partyId: string | null) =>
    partyId ? parties.find((p) => p.id === partyId)?.name || "-" : "-";

  const columns = [
    { key: "name", label: "Name" },
    { key: "slug", label: "Slug" },
    { key: "title", label: "Title" },
    { key: "nationId", label: "Nation", render: (p: Politician) => getNationName(p.nationId) },
    { key: "partyId", label: "Party", render: (p: Politician) => getPartyName(p.partyId) },
    { key: "upvotes", label: "Upvotes" },
    { key: "downvotes", label: "Downvotes" },
  ];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Politicians</h1>
        <button
          onClick={() => {
            setEditingPolitician(null);
            setShowForm(true);
          }}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Add Politician
        </button>
      </div>

      {showForm && (
        <div className="mb-6 rounded border bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">
            {editingPolitician ? "Edit Politician" : "Add Politician"}
          </h2>
          <AdminForm
            fields={fields}
            initialValues={editingPolitician || {}}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingPolitician(null);
            }}
          />
        </div>
      )}

      <AdminTable
        data={politicians}
        columns={columns}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isLoading={isLoading}
      />
    </div>
  );
}

