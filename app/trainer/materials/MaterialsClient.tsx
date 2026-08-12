"use client";

import React, { useState, useEffect, useTransition, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  FileSpreadsheet,
  FileVideo,
  FileArchive,
  FileText,
  Inbox,
  Plus,
  Calendar,
  Search,
  Filter,
  ChevronDown,
  Sparkles,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { getTrainerMaterials } from "./actions";
import { MaterialItem, ClassOption, TypeOption } from "./types";

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/badge";
import Pagination from "@/components/ui/Pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import UniversalFilterCard, { FilterDropdown } from "@/components/ui/UniversalFilterCard";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";
import DataTable from "@/components/ui/DataTable";

interface MaterialsClientProps {
  initialMaterials: MaterialItem[];
  initialCount: number;
  classes: ClassOption[];
  types: TypeOption[];
}

export default function MaterialsClient({
  initialMaterials,
  initialCount,
  classes,
  types,
}: MaterialsClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [materials, setMaterials] = useState<MaterialItem[]>(initialMaterials);
  const [totalCount, setTotalCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  // Success flash message (set when arriving with ?created=1)
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Filter and search states
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [classId, setClassId] = useState("");
  const [isClassDropdownOpen, setIsClassDropdownOpen] = useState(false);
  const classDropdownRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);
  const limit = 8;

  const [isPending, startTransition] = useTransition();

  // Click outside listener for class dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (classDropdownRef.current && !classDropdownRef.current.contains(e.target as Node)) {
        setIsClassDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Escape key handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsClassDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Tracks whether this is the first render — skips the automatic refetch on
  // initial mount so the server-provided initialMaterials are used directly.
  const isInitialMount = useRef(true);

  // Show success toast when arriving from a successful material creation.
  useEffect(() => {
    if (searchParams.get("created") === "1") {
      setSuccessMessage("Material uploaded successfully.");
      router.replace("/trainer/materials");
      const timer = setTimeout(() => setSuccessMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once on mount only

  const fetchMaterials = () => {
    setLoading(true);
    startTransition(async () => {
      try {
        const result = await getTrainerMaterials({
          search: search || undefined,
          typeFilter: typeFilter !== "all" ? typeFilter : undefined,
          classId: classId || undefined,
          page,
          limit,
        });

        if (result.success) {
          setMaterials(result.materials);
          setTotalCount(result.totalCount);
        }
      } catch (err) {
        console.error("Failed to query materials list:", err);
      } finally {
        setLoading(false);
      }
    });
  };

  // Fetch materials whenever search, filter, class, or page selection changes.
  // isInitialMount guard ensures we do NOT refetch on first render — we use
  // the server-provided initialMaterials for the first paint.
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    fetchMaterials();
  }, [search, typeFilter, classId, page]);

  // Reset page to 1 when filters change
  const handleFilterChange = (newType: string) => {
    setTypeFilter(newType);
    setPage(1);
  };

  const handleClassChange = (newClass: string) => {
    setClassId(newClass);
    setPage(1);
  };

  const getMaterialIcon = (type: string) => {
    switch (type) {
      case "Video":
        return FileVideo;
      case "Worksheet":
        return FileSpreadsheet;
      case "Zip File":
        return FileArchive;
      case "Notes":
      case "Presentation":
      case "Document":
      default:
        return FileText;
    }
  };

  const showSkeleton = loading || isPending;

  return (
    <TrainerPageLayout scrollable={true} className="pb-8 pr-2">
      {/* Success toast — shown after successful material creation via ?created=1 */}
      {successMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 bg-[#07104d] text-white rounded-xl shadow-xl text-xs font-semibold animate-in fade-in slide-in-from-bottom-5">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <PageHeader
        title="Learning Materials"
        description="View and manage all uploaded curriculum resources."
        actions={
          <Button
            variant="primary"
            onClick={() => router.push("/trainer/materials/create")}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            className="shadow-sm hover:shadow-md transition-all duration-200"
          >
            Upload Material
          </Button>
        }
      />

      {/* ── Unified Filter Card ─────────────────────────────────────── */}
      <UniversalFilterCard
        tabs={types.map((type) => ({ id: type.value, label: type.label }))}
        activeTab={typeFilter}
        onTabChange={handleFilterChange}
        searchPlaceholder="Search materials..."
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchAriaLabel="Search materials"
        filters={
          <FilterDropdown
            label="All Classes"
            value={classId}
            options={[
              { id: "", label: "All Classes" },
              ...classes.map((c) => ({
                id: c.id,
                label: c.title,
              })),
            ]}
            onChange={(id) => handleClassChange(id)}
            ariaLabel="Filter by class"
          />
        }
        count={totalCount}
        countLabel="Materials"
      />
      {/* ── End Unified Filter Card ────────────────────────────────────── */}

      {/* ── Table & Pagination Container Card ─────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm overflow-hidden flex flex-col">
        <DataTable
          isLoading={showSkeleton}
          hasData={materials.length > 0}
          className="flex-grow"
          emptyState={
            <div className="flex flex-col items-center justify-center py-6 text-center w-full min-h-[360px] select-none bg-slate-50/20">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 max-w-[460px] w-full shadow-sm flex flex-col items-center justify-center animate-in fade-in duration-350">
                <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mb-5">
                  <Inbox className="w-7 h-7 text-slate-400 stroke-[1.5]" />
                </div>
                <h3 className="text-[16px] font-black text-[#1E1B4B] mb-2 leading-none">
                  No Materials Found
                </h3>
                <p className="text-[11.5px] font-semibold text-[#64748B] leading-relaxed mb-6 max-w-[320px]">
                  No curriculum materials match your current filters.
                </p>
                <Button
                  variant="primary"
                  onClick={() => router.push("/trainer/materials/create")}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  className="shadow-sm hover:shadow-md transition-all duration-200 h-10 px-5 rounded-xl text-[11px] font-bold"
                >
                  Upload Material
                </Button>
              </div>
            </div>
          }
        >
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#e2e8f0] text-[10px] font-extrabold text-[#64748B] uppercase tracking-wider select-none">
              <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "260px" }}>
                Material
              </th>
              <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "120px", width: "120px" }}>
                Course
              </th>
              <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "140px", width: "140px" }}>
                Batch
              </th>
              <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "150px", width: "150px" }}>
                Uploaded On
              </th>
              <th className="px-5 py-3 font-extrabold select-none text-center align-middle" style={{ minWidth: "100px", width: "100px" }}>
                Downloads
              </th>
            </tr>
          </thead>
          <tbody className="text-[11px] font-bold text-slate-800 divide-y divide-[#F1F5F9]">
            {materials.map((material) => {
              const Icon = getMaterialIcon(material.type);
              return (
                <tr
                  key={material.id}
                  onClick={() => router.push(`/trainer/materials/${material.id}`)}
                  className="border-b border-[#f1f5f9] hover:bg-[#F8FAFC] transition-colors group cursor-pointer"
                >
                  {/* Material */}
                  <td className="px-5 py-4 align-middle">
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <div className={cn("w-8 h-8 rounded-full border flex items-center justify-center flex-shrink-0 select-none", material.bgColor, "border-slate-100")}>
                        <Icon className={cn("w-4 h-4", material.iconColor)} />
                      </div>
                      <div className="min-w-0 text-left">
                        <Link
                          href={`/trainer/materials/${material.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-[11.5px] font-extrabold text-[#1E1B4B] hover:text-[#613AF5] transition-colors line-clamp-2 leading-tight"
                        >
                          {material.name}
                        </Link>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[9px] font-bold text-[#64748B]">Size: {material.size}</span>
                          <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold leading-none bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wider">
                            {material.type}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Course */}
                  <td className="px-5 py-4 align-middle text-left">
                    <span className="inline-flex px-2 py-0.5 rounded text-[8.5px] font-extrabold bg-purple-50 border border-purple-100 text-purple-700 uppercase tracking-wider">
                      {material.course}
                    </span>
                  </td>

                  {/* Batch */}
                  <td className="px-5 py-4 align-middle text-left whitespace-nowrap">
                    <span className="text-[#613AF5] font-extrabold text-[10.5px]">{material.batch}</span>
                  </td>

                  {/* Uploaded On */}
                  <td className="px-5 py-4 align-middle text-left whitespace-nowrap">
                    <span className="flex items-center gap-1.5 text-slate-700 font-bold text-[10.5px]">
                      <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                      {material.date}
                    </span>
                  </td>

                  {/* Downloads */}
                  <td className="px-5 py-4 align-middle text-center whitespace-nowrap">
                    <div className="flex items-center justify-center gap-1">
                      <Download className="w-3.5 h-3.5 text-[#94A3B8]" />
                      <span className="text-[11.5px] font-extrabold text-[#1E1B4B]">{material.downloads}</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </DataTable>

        {/* Pagination Footer */}
        <Pagination
          currentPage={page}
          totalCount={totalCount}
          itemsPerPage={limit}
          onPageChange={setPage}
          isLoading={loading || isPending}
        />
      </div>
    </TrainerPageLayout>
  );
}
