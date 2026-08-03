"use client";

import React, { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, FileSpreadsheet, FileVideo, FileArchive, FileText, Inbox, Plus, Calendar } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { getTrainerMaterials } from "./actions";
import { MaterialItem, ClassOption, TypeOption } from "./types";

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/badge";
import Pagination from "@/components/ui/Pagination";
import { Button } from "@/components/ui/button";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";
import ListCard from "@/components/ui/ListCard";

interface MaterialsClientProps {
  initialMaterials: MaterialItem[];
  initialCount: number;
  classes: ClassOption[];
  types: TypeOption[];
}

const MaterialSkeleton = () => (
  <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3.5 animate-pulse relative">
    <div className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl bg-slate-200" />
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-slate-100 rounded-lg animate-pulse" />
        <div className="h-4.5 bg-slate-100 rounded w-[200px] animate-pulse" />
      </div>
      <div className="h-5 bg-slate-100 rounded w-16 animate-pulse" />
    </div>
    <div className="h-3.5 bg-slate-100 rounded w-1/3 ml-11 animate-pulse" />
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2 ml-11">
      <div className="h-3 bg-slate-100 rounded w-28 animate-pulse" />
      <div className="h-3 bg-slate-100 rounded w-20 animate-pulse" />
      <div className="h-3 bg-slate-100 rounded w-24 animate-pulse" />
      <div className="h-3 bg-slate-100 rounded w-12 animate-pulse" />
    </div>
  </div>
);

export default function MaterialsClient({
  initialMaterials,
  initialCount,
  classes,
  types,
}: MaterialsClientProps) {
  const router = useRouter();
  const [materials, setMaterials] = useState<MaterialItem[]>(initialMaterials);
  const [totalCount, setTotalCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  // Filter and search states
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [classId, setClassId] = useState("");
  const [page, setPage] = useState(1);
  const limit = 8;

  const [isPending, startTransition] = useTransition();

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

  // Fetch materials whenever search, filter, class, or page selection changes
  useEffect(() => {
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
    <TrainerPageLayout scrollable={false}>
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

      {/* Main Roster Grid */}
      <div className="flex-1 min-h-0 flex flex-col bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden transition-all duration-300 hover:border-[#613AF5]/40 hover:shadow-md">
        {/* Table Filters Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 flex-shrink-0 p-4 border-b border-[#E2E8F0] bg-white">
          <div className="relative w-full sm:max-w-xs select-none">
            <input
              type="text"
              placeholder="Search materials..."
              aria-label="Search materials"
              className="w-full text-[11px] h-10 font-semibold border border-[#E2E8F0] rounded-xl pl-9 pr-3 py-2 placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] shadow-xs bg-white select-none transition"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto">
            <select
              value={classId}
              aria-label="Filter by class"
              onChange={(e) => handleClassChange(e.target.value)}
              className="text-[11px] h-10 w-full sm:w-[150px] font-semibold border border-[#E2E8F0] rounded-xl px-3 bg-white text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] shadow-xs cursor-pointer transition"
            >
              <option value="">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Type Category selection tabs */}
        <div className="flex-shrink-0 flex items-center gap-6 border-b border-[#E2E8F0] px-6 pt-2.5 bg-slate-50/10 overflow-x-auto whitespace-nowrap no-scrollbar">
          {types.map((type) => (
            <button
              key={type.value}
              onClick={() => handleFilterChange(type.value)}
              className={cn(
                "text-[11px] font-extrabold pb-2.5 transition-colors border-b-[3px] relative cursor-pointer",
                typeFilter === type.value
                  ? "text-[#613AF5] border-[#613AF5]"
                  : "text-[#64748B] border-transparent hover:text-[#613AF5]"
              )}
            >
              {type.label}
            </button>
          ))}
        </div>

        {/* Scrollable list container */}
        <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-[#FAFBFD] no-scrollbar relative min-h-[220px]">
          {showSkeleton ? (
            <div className="space-y-3">
              {Array.from({ length: limit }).map((_, idx) => (
                <MaterialSkeleton key={idx} />
              ))}
            </div>
          ) : materials.length > 0 ? (
            materials.map((material) => {
              const Icon = getMaterialIcon(material.type);
              return (
                <ListCard
                  key={material.id}
                  onClick={() => router.push(`/trainer/materials/${material.id}`)}
                  className="hover:border-[#613AF5]/60 hover:shadow-md hover:-translate-y-0.5 hover:bg-white p-5 bg-white border border-[#E2E8F0] transition-all duration-300"
                  icon={
                    <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", material.bgColor)}>
                      <Icon className={cn("w-4 h-4", material.iconColor)} />
                    </div>
                  }
                  title={
                    <Link
                      href={`/trainer/materials/${material.id}`}
                      className="text-[13px] font-extrabold text-[#1E1B4B] hover:text-[#613AF5] transition-colors truncate"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {material.name}
                    </Link>
                  }
                  leftBadge={
                    <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold leading-none bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wider">
                      {material.type}
                    </span>
                  }
                  subtitle={`Size: ${material.size}`}
                  columns={[
                    {
                      label: "Course",
                      content: (
                        <span className="inline-flex px-2 py-0.5 rounded text-[8.5px] font-extrabold bg-purple-50 border border-purple-100 text-purple-700 uppercase tracking-wider">
                          {material.course}
                        </span>
                      ),
                      widthClass: "w-[150px]"
                    },
                    {
                      label: "Batch",
                      content: <span className="text-[#613AF5] font-extrabold">{material.batch}</span>,
                      widthClass: "w-[120px]"
                    },
                    {
                      label: "Uploaded On",
                      content: (
                        <span className="flex items-center gap-1.5 text-slate-700 font-bold whitespace-nowrap">
                          <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                          {material.date}
                        </span>
                      ),
                      widthClass: "w-[140px]"
                    },
                    {
                      label: "Downloads",
                      content: <span className="text-[12px] font-extrabold text-[#1E1B4B]">{material.downloads}</span>,
                      widthClass: "w-20"
                    }
                  ]}
                />
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-[#E2E8F0] rounded-2xl w-full h-[400px] shadow-sm select-none">
              <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mb-6">
                <Inbox className="w-8 h-8 text-slate-400 stroke-[1.5]" />
              </div>
              <h3 className="text-[15px] font-extrabold text-[#1E1B4B] mb-1.5 leading-none">
                No Materials Found
              </h3>
              <p className="text-xs font-semibold text-slate-400 max-w-xs leading-relaxed mb-6">
                No curriculum materials match your current filters.
              </p>
              <Button
                variant="primary"
                onClick={() => router.push("/trainer/materials/create")}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                className="shadow-sm hover:shadow-md transition-all duration-200"
              >
                Upload Material
              </Button>
            </div>
          )}
        </div>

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
