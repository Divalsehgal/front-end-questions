'use client';
import { contentText, type ContentTitles } from '@fe-grind/content/localize';
import { useMessages } from 'next-intl';

/**
 * Translated subject, topic and question titles with English fallback. The titles travel with the
 * UI messages (`Content`, see src/i18n/request.ts), which English leaves out.
 */
export const useContentText = () => contentText((useMessages() as { Content?: ContentTitles }).Content);
