"use client";

import { useState, useEffect, useCallback } from "react";
import { AdminTable } from "@/components/admin/AdminTable";
import { AdminForm } from "@/components/admin/AdminForm";
import type { President, Nation, Party } from "@/db/schema";

export default function PresidentsAdmin() {
  const [presidents, setPresidents] = useState<President[]>([]);
  const [nations, setNations] = useState<Nation[]>([]);
  const [parties, setParties] = useState<Party[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPresident, setEditingPresident] = useState<President | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    const [presidentsRes, nationsRes, partiesRes] = await Promise.all([
      fetch("/api/admin/presidents"),
      fetch("/api/admin/nations"),
      fetch("/api/admin/parties"),
    ]);
    if (presidentsRes.ok) setPresidents(await presidentsRes.json());
    if (nationsRes.ok) setNations(await nationsRes.json());
    if (partiesRes.ok) setParties(await partiesRes.json());
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const fields = [
    { name: "name", label: "Name", required: true },
    { name: "slug", label: "URL Slug", required: true, placeholder: "e.g., joe-biden" },
    { name: "title", label: "Title", placeholder: "e.g., President, Prime Minister" },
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
    { name: "isCurrent", label: "Current Head of State", type: "checkbox" as const },
    { name: "termStart", label: "Term Start", type: "date" as const },
    { name: "termEnd", label: "Term End", type: "date" as const },
    { name: "bio", label: "Biography", type: "textarea" as const },
    { name: "birthDate", label: "Birth Date", type: "date" as const },
    { name: "imageUrl", label: "Image URL" },
  ];

  const handleSubmit = async (values: Record<string, unknown>) => {
    const url = editingPresident
      ? `/api/admin/presidents/${editingPresident.id}`
      : "/api/admin/presidents";
    const method = editingPresident ? "PUT" : "POST";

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
    setEditingPresident(null);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/presidents/${id}`, { method: "DELETE" });
    if (res.ok) fetchData();
  };

  const handleEdit = (president: President) => {
    setEditingPresident(president);
    setShowForm(true);
  };

  const getNationName = (nationId: string) => nations.find((n) => n.id === nationId)?.name || "-";
  const getPartyName = (partyId: string | null) =>
    partyId ? parties.find((p) => p.id === partyId)?.name || "-" : "-";

  const columns = [
    { key: "name", label: "Name" },
    { key: "slug", label: "Slug" },
    { key: "title", label: "Title" },
    { key: "nationId", label: "Nation", render: (p: President) => getNationName(p.nationId) },
    { key: "partyId", label: "Party", render: (p: President) => getPartyName(p.partyId) },
    {
      key: "isCurrent",
      label: "Current",
      render: (p: President) => (p.isCurrent ? "Yes" : "No"),
    },
    { key: "upvotes", label: "Upvotes" },
    { key: "downvotes", label: "Downvotes" },
  ];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Presidents / Heads of State</h1>
        <button
          onClick={() => {
            setEditingPresident(null);
            setShowForm(true);
          }}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Add President
        </button>
      </div>

      {showForm && (
        <div className="mb-6 rounded border bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">
            {editingPresident ? "Edit President" : "Add President"}
          </h2>
          <AdminForm
            fields={fields}
            initialValues={editingPresident || {}}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingPresident(null);
            }}
          />
        </div>
      )}

      <AdminTable
        data={presidents}
        columns={columns}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isLoading={isLoading}
      />
    </div>
  );
}

