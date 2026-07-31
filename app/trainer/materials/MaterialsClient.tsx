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
import EmptyState from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/button";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";
import ListCard from "@/components/ui/ListCard";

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
          >
            Upload Material
          </Button>
        }
      />

      {/* Main Roster Grid */}
      <div className="flex-1 min-h-0 flex flex-col bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden transition-all duration-300 hover:border-[#613AF5] hover:shadow-md">
        {/* Table Filters Toolbar */}
        <div className="flex-shrink-0 flex flex-col lg:flex-row lg:items-center justify-between p-4 gap-3 bg-white border-b border-[#e2e8f0]">
          <div className="flex flex-wrap items-center gap-3 w-full">
            {/* Search Input */}
            <div className="relative w-full lg:w-64">
              <Search className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none h-full text-slate-400 w-4" />
              <input
                type="text"
                placeholder="Search materials..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="block w-full pl-9 pr-3 py-2 border border-[#e2e8f0] rounded-xl text-[11px] font-semibold placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white transition-all h-10"
              />
            </div>

            {/* Target Class Selection Filter */}
            <select
              value={classId}
              onChange={(e) => handleClassChange(e.target.value)}
              className="px-3.5 py-2 border border-[#e2e8f0] rounded-xl text-[11px] font-extrabold text-[#1E1B4B] bg-white focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer h-10 min-w-[130px]"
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
        <div className="px-6 border-b border-[#e2e8f0] overflow-x-auto no-scrollbar bg-slate-50/10 flex-shrink-0">
          <div className="flex items-center gap-6 flex-nowrap w-max">
            {types.map((type) => (
              <button
                key={type.value}
                onClick={() => handleFilterChange(type.value)}
                className={cn(
                  "py-3.5 text-[11px] font-extrabold relative transition-colors cursor-pointer border-b-[3px] border-transparent",
                  typeFilter === type.value
                    ? "text-[#613AF5] border-[#613AF5]"
                    : "text-[#64748B] hover:text-[#1E1B4B]"
                )}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable list container */}
        <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-[#FAFBFD] no-scrollbar relative min-h-[200px]">
          {(loading || isPending) && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-xs flex items-center justify-center z-40 transition-opacity duration-200">
              <div className="w-7 h-7 border-3 border-[#613AF5]/20 border-t-[#613AF5] rounded-full animate-spin" />
            </div>
          )}

          {materials.length > 0 ? (
            materials.map((material) => {
              const Icon = getMaterialIcon(material.type);
              return (
                <ListCard
                  key={material.id}
                  onClick={() => router.push(`/trainer/materials/${material.id}`)}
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
            <EmptyState
              title="No Materials Found"
              description="No curriculum materials match your filter requirements."
              icon={Inbox}
            />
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
