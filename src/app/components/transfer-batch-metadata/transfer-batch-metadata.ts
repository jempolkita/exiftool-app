import { Component, DOCUMENT, Inject, OnInit, signal } from '@angular/core';
import { audioSupportedRead, audioSupportedReadWrite, extensionToMime, imageSupportedRead, imageSupportedReadWrite, videoSupportedRead, videoSupportedReadwrite } from '../../utils/constants';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MetadataService } from '../../services/metadata-service';
import { CommonUtils } from '../../utils/common';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { NgbTooltipModule, NgbAlertModule, NgbProgressbarModule } from '@ng-bootstrap/ng-bootstrap';
import { 
  bootstrapFolder2Open, 
  bootstrapCheck2Circle, 
  bootstrapImage, 
  bootstrapFilm, 
  bootstrapMusicNoteBeamed, 
  bootstrapPlayCircle, 
  bootstrapArrowRightShort,
  bootstrapLightningChargeFill,
  bootstrapFolderSymlinkFill,
  bootstrapChevronDown,
  bootstrapChevronUp,
  bootstrapCheckCircleFill,
  bootstrapXCircleFill,
  bootstrapExclamationTriangleFill,
  bootstrapArrowsExpand,
  bootstrapArrowsCollapse,
  bootstrapCheckAll,
  bootstrapSlashCircle,
  bootstrapSearch,
  bootstrapShieldCheck,
  bootstrapShieldExclamation,
  bootstrapCloudUpload,
  bootstrapInfoCircle,
  bootstrapListCheck
} from '@ng-icons/bootstrap-icons';

type ExifSupport = "read-write" | "read-only" | "unsupported";

@Component({
  selector: 'app-transfer-batch-metadata',
  standalone: true,
  templateUrl: './transfer-batch-metadata.html',
  styleUrl: './transfer-batch-metadata.scss',
  imports: [CommonModule, FormsModule, NgIcon, NgbTooltipModule, NgbAlertModule, NgbProgressbarModule],
  providers: [CommonUtils],
  viewProviders: [provideIcons({ 
    bootstrapFolder2Open, 
    bootstrapCheck2Circle, 
    bootstrapImage, 
    bootstrapFilm, 
    bootstrapMusicNoteBeamed, 
    bootstrapPlayCircle, 
    bootstrapArrowRightShort,
    bootstrapLightningChargeFill,
    bootstrapFolderSymlinkFill,
    bootstrapChevronDown,
    bootstrapChevronUp,
    bootstrapCheckCircleFill,
    bootstrapXCircleFill,
    bootstrapExclamationTriangleFill,
    bootstrapArrowsExpand,
    bootstrapArrowsCollapse,
    bootstrapCheckAll,
    bootstrapSlashCircle,
    bootstrapSearch,
    bootstrapShieldCheck,
    bootstrapShieldExclamation,
    bootstrapCloudUpload,
    bootstrapInfoCircle,
    bootstrapListCheck
  })]
})
export class transferBatchMetadata implements OnInit {
  @Inject(DOCUMENT) private document: Document | undefined
  
  window = window as any;

  fileType: 'image' | 'video' | 'audio' = 'image';
  supportedTags: string[] = [];
  selectedTags = new Set<string>();

  sourceFolder: string = '';
  destinationFolder: string = '';
  preserveBackup: boolean = true;
  progress = signal<any[]>([]);
  dataShow = signal<any[]>([]);

  viewTagsColumns: string[][] = [];
  maxTagsPerColumn = 5;

  constructor(
    private sanitizer: DomSanitizer,
    private metadataService: MetadataService,
    public common: CommonUtils
  ) {
    const electronAPI = (window as any).electronAPI;
    if (electronAPI?.onMetadataProgress) {
      this.window.electronAPI.onMetadataProgress((data: any) => {
        if (data.done) {
          console.log("✅ Semua selesai");
        } else {
          const item = {
            ...data,
            success: data.success !== false,
            expanded: true
          };
          this.progress.update(prev => [...prev, item]);
        }
      });
    }
  }

  toggleExpand(item: any) {
    item.expanded = !item.expanded;
  }

  expandAll() {
    this.progress.update(list => list.map(item => ({ ...item, expanded: true })));
  }

  collapseAll() {
    this.progress.update(list => list.map(item => ({ ...item, expanded: false })));
  }

  getSuccessCount(): number {
    return this.progress().filter(i => i.success !== false).length;
  }

  getFailedCount(): number {
    return this.progress().filter(i => i.success === false).length;
  }

  ngOnInit(): void {
    this.loadTags();
  }

  async selectSourceFolder() {
    const folderPath = await this.window.electronAPI.pickFolder();
    if (folderPath) this.sourceFolder = folderPath;
  }

  async selectDestinationFolder() {
    const folderPath = await this.window.electronAPI.pickFolder();
    if (folderPath) this.destinationFolder = folderPath;
  }

  async startTransferMetadata() {
    if (!this.sourceFolder) {
      alert('Pilih folder sumber terlebih dahulu.');
      return;
    }
    if (!this.destinationFolder) {
      alert('Pilih folder tujuan terlebih dahulu.');
      return;
    }
    if (this.sourceFolder === this.destinationFolder) {
      alert('Folder sumber dan tujuan tidak boleh sama.');
      return;
    }
    if (this.selectedTags.size === 0) {
      alert('Pilih minimal satu tag metadata untuk ditransfer.');
      return;
    }
    this.progress.set([]);
    await this.window.electronAPI.transferMetadata(this.sourceFolder, this.destinationFolder, Array.from(this.selectedTags), this.fileType, this.preserveBackup);
  }

  getSafeUrl(filePath: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl('file://' + filePath);
  }

  onTypeChange(type: 'image' | 'video' | 'audio') {
    this.fileType = type;
    this.supportedTags = [];
    this.viewTagsColumns = [];
    this.selectedTags.clear();
    this.loadTags();
  }

  groupByCategory = false;

  getTagCategory(tag: string): string {
    const t = tag.toLowerCase();
    if (t.includes('date') || t.includes('time') || t.includes('modify') || t.includes('create')) {
      return 'Tanggal & Waktu';
    }
    if (t.includes('gps') || t.includes('lat') || t.includes('lon') || t.includes('alt') || t.includes('direction')) {
      return 'GPS / Lokasi';
    }
    if (t.includes('make') || t.includes('model') || t.includes('serial') || t.includes('software') || t.includes('lens') || t.includes('exposure') || t.includes('aperture') || t.includes('iso') || t.includes('focal') || t.includes('whitebalance') || t.includes('flash')) {
      return 'Kamera / Sensor';
    }
    if (t.includes('width') || t.includes('height') || t.includes('size') || t.includes('duration') || t.includes('codec') || t.includes('rate') || t.includes('channel') || t.includes('mime') || t.includes('type') || t.includes('file') || t.includes('bitrate') || t.includes('rotation') || t.includes('aspect') || t.includes('samplerate') || t.includes('track') || t.includes('number')) {
      return 'Informasi Media';
    }
    return 'Deskripsi & Metadata';
  }

  getGroupedTags() {
    const groups: { [key: string]: string[] } = {};
    for (const tag of this.supportedTags) {
      const cat = this.getTagCategory(tag);
      if (!groups[cat]) {
        groups[cat] = [];
      }
      groups[cat].push(tag);
    }
    return Object.keys(groups).sort().map(cat => ({
      category: cat,
      tags: groups[cat]
    }));
  }

  loadTags() {
    this.metadataService.getSupportedTags().subscribe((tags: any) => {
      this.selectedTags.clear();
      const rawTags = tags[this.fileType] || [];
      this.supportedTags = [...rawTags].sort((a: string, b: string) => a.localeCompare(b));
    });
  }

  tagSearchQuery: string = '';
  isDraggingSource: boolean = false;
  isDraggingDestination: boolean = false;

  get filteredTags(): string[] {
    if (!this.tagSearchQuery.trim()) {
      return this.supportedTags;
    }
    const q = this.tagSearchQuery.toLowerCase().trim();
    return this.supportedTags.filter(t => t.toLowerCase().includes(q));
  }

  selectAllTags() {
    this.filteredTags.forEach(t => this.selectedTags.add(t));
  }

  deselectAllTags() {
    this.selectedTags.clear();
  }

  onDragOverSource(event: any) {
    event.preventDefault();
    event.stopPropagation();
    this.isDraggingSource = true;
  }

  onDragLeaveSource(event: any) {
    event.preventDefault();
    event.stopPropagation();
    this.isDraggingSource = false;
  }

  onDropSource(event: any) {
    event.preventDefault();
    event.stopPropagation();
    this.isDraggingSource = false;
    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      const droppedFile = event.dataTransfer.files[0] as any;
      if (droppedFile.path) {
        this.sourceFolder = droppedFile.path;
      }
    }
  }

  onDragOverDest(event: any) {
    event.preventDefault();
    event.stopPropagation();
    this.isDraggingDestination = true;
  }

  onDragLeaveDest(event: any) {
    event.preventDefault();
    event.stopPropagation();
    this.isDraggingDestination = false;
  }

  onDropDest(event: any) {
    event.preventDefault();
    event.stopPropagation();
    this.isDraggingDestination = false;
    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      const droppedFile = event.dataTransfer.files[0] as any;
      if (droppedFile.path) {
        this.destinationFolder = droppedFile.path;
      }
    }
  }

  getGroupedFilteredTags() {
    const groups: { [key: string]: string[] } = {};
    for (const tag of this.filteredTags) {
      const cat = this.getTagCategory(tag);
      if (!groups[cat]) {
        groups[cat] = [];
      }
      groups[cat].push(tag);
    }
    return Object.keys(groups).sort().map(cat => ({
      category: cat,
      tags: groups[cat]
    }));
  }

  toggleTag(tag: string) {
    if (this.selectedTags.has(tag)) {
      this.selectedTags.delete(tag);
    } else {
      this.selectedTags.add(tag);
    }
  }

  fileIs(filePath: string): 'video' | 'image' | 'audio' | 'unknown' {
    return this.common.fileIs(filePath);
  }

  getTargetDataAfterValue(item: any, idx: number): string {
    const val = item.tags?.target?.dataAfter?.[idx]?.value;
    if (!val) return '-';
    return val.rawValue || val;
  }

  hasTargetDataAfterValue(item: any, idx: number): boolean {
    return !!item.tags?.target?.dataAfter?.[idx]?.value;
  }
}

