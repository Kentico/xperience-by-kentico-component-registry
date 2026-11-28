export interface PageVariantDto {
  contentItemCommonDataId: number;
  languageName: string;
  lastModified?: string;
  configurationJson: string;
  configurationType: string;
  isPublished?: boolean;
  adminPath?: string;
}

export interface PageUsageDto {
  webPageItemId: number;
  contentItemId: number;
  pageName: string;
  pagePath: string;
  channelDisplayName: string;
  contentTypeDisplayName: string;
  isPublished: boolean;
  createdAt: string;
  modifiedAt?: string;
  variants: PageVariantDto[];
}

export interface ComponentUsageDetailDto {
  componentIdentifier: string;
  componentType: string;
  totalPagesUsing: number;
  totalVariants: number;
  lastModified?: string;
  pages: PageUsageDto[];
}

export interface ComponentDto {
  identifier: string;
  name: string;
  description?: string;
  iconClass?: string;
  markedTypeName?: string;
}

export interface PageTemplateDto {
  identifier: string;
  name: string;
  description?: string;
  iconClass?: string;
  markedTypeName?: string;
  contentTypeNames: string[];
}
export interface EmailComponentDto {
  identifier: string;
  name: string;
  description?: string;
  iconClass?: string;
  markedTypeName?: string;
  propertiesTypeName?: string;
}

export interface EmailTemplateDto {
  identifier: string;
  name: string;
  description?: string;
  iconClass?: string;
  markedTypeName?: string;
  contentTypeNames: string[];
}

export interface EmailConfigurationVariantDto {
  contentItemCommonDataId: number;
  languageName: string;
  lastModified?: string;
  configurationJson: string;
  configurationType: string;
  isPublished?: boolean;
  adminPath?: string;
}

export interface EmailConfigurationUsageDto {
  emailConfigurationId: number;
  contentItemId: number;
  configurationName: string;
  configurationPurpose: string;
  channelDisplayName: string;
  contentTypeDisplayName: string;
  createdAt: string;
  modifiedAt?: string;
  variants: EmailConfigurationVariantDto[];
}

export interface EmailConfigurationUsageDetailDto {
  componentIdentifier: string;
  componentType: string;
  totalEmailConfigurationsUsing: number;
  totalVariants: number;
  lastModified?: string;
  emailConfigurations: EmailConfigurationUsageDto[];
}

export interface FormComponentDto {
  identifier: string;
  name: string;
  description?: string;
  iconClass?: string;
  markedTypeName?: string;
}

export interface FormSectionDto {
  identifier: string;
  name: string;
  description?: string;
  iconClass?: string;
  markedTypeName?: string;
}

export interface FormClassUsageDto {
  classId: number;
  classDisplayName: string;
  className: string;
  classXmlSchema: string;
  classFormDefinition: string;
  classTableName: string;
  classLastModified?: string;
}

export interface FormBuilderFormUsageDto {
  formID: number;
  formWorkspaceID: number;
  formName: string;
  formDisplayName: string;
  formBuilderLayout: string;
  formLastModified?: string;
  adminPath?: string;
}

export interface FormComponentUsageDetailDto {
  componentIdentifier: string;
  componentType: string;
  totalFormClassesUsing: number;
  totalFormBuilderFormsUsing: number;
  lastModified?: string;
  formClasses: FormClassUsageDto[];
  formBuilderForms: FormBuilderFormUsageDto[];
}

export interface AutomationStepDto {
  identifier: string;
  name: string;
  description?: string;
  iconName?: string;
  implementationTypeName?: string;
  propertiesTypeName?: string;
}

export interface AutomationTriggerDto extends AutomationStepDto {
  triggerDataTypeName?: string;
  objectType?: string;
}

export interface AutomationStepParameterDto {
  name: string;
  value: string;
}

export interface AutomationProcessStepUsageDto {
  objectID: number;
  name?: string;
  displayName: string;
  lastModified?: string;
  parameters: AutomationStepParameterDto[];
}

export interface AutomationProcessUsageDto {
  processID: number;
  processDisplayName: string;
  processName: string;
  isEnabled: boolean;
  lastModified?: string;
  adminPath?: string;
  usages: AutomationProcessStepUsageDto[];
}

export interface AutomationStepUsageDetailDto {
  componentIdentifier: string;
  componentType: string;
  totalProcessesUsing: number;
  totalUsages: number;
  lastModified?: string;
  processes: AutomationProcessUsageDto[];
}

export interface AdminFormComponentDto {
  identifier: string;
  name: string;
  markedTypeName?: string;
  isAvailable: boolean;
}

export interface AdminFormComponentFieldUsageDto {
  fieldName: string;
  fieldGuid?: string;
  fieldCaption?: string;
  schemaIdentifier?: string;
  schemaName?: string;
  schemaCodeName?: string;
}

export interface AdminFormComponentUIFormUsageDto {
  formId: number;
  formName: string;
  formDisplayName: string;
  formLastModified?: string;
  adminPath?: string;
  fields: AdminFormComponentFieldUsageDto[];
}

export interface AdminFormComponentClassUsageDto {
  classId: number;
  className: string;
  classDisplayName: string;
  classType?: string;
  classLastModified?: string;
  adminPath?: string;
  reusableFieldSchemaIdentifier?: string;
  fields: AdminFormComponentFieldUsageDto[];
  uiForms: AdminFormComponentUIFormUsageDto[];
}

export interface AdminFormComponentUsageDetailDto {
  componentIdentifier: string;
  totalClassesUsing: number;
  totalFieldsUsing: number;
  lastModified?: string;
  classes: AdminFormComponentClassUsageDto[];
}
