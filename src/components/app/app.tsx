import { defaultArticleState } from '@/constants/articleProps.ts';
import { clsx } from 'clsx';
// Подключаем состояние чтобы хранить настройки примененные к статье
import { useState } from 'react';

import { ArticleParamsForm } from '@components/article-params-form';

import { Article } from '../article/Article';

import type { CSSProperties } from 'react';
// Используем общий тип настроек для страницы и формы
import type { ArticleStateType } from 'src/constants/articleProps';

// Подключаем стили контейнера с именем модуля из проекта
import styles from './index.module.scss';

export const App = (): React.JSX.Element => {
  // Храним настройки которые сейчас действуют на странице
  const [appliedSettings, setAppliedSettings] =
    // При первом открытии используем начальные настройки статьи
    useState<ArticleStateType>(defaultArticleState);

  return (
    <main
      className={clsx(styles.main)}
      style={
        {
          // Передаем статье выбранный шрифт
          '--font-family': appliedSettings.fontFamilyOption.value,
          // Передаем размер шрифта для текста статьи
          '--font-size': appliedSettings.fontSizeOption.value,
          // Передаем цвет текста статьи
          '--font-color': appliedSettings.fontColor.value,
          // Передаем ширину колонки статьи
          '--container-width': appliedSettings.contentWidth.value,
          // Передаем цвет фона страницы
          '--bg-color': appliedSettings.backgroundColor.value,
        } as CSSProperties
      }
    >
      {/* Даем форме способ изменить примененные настройки */}
      <ArticleParamsForm onApply={setAppliedSettings} />
      {/* Указываем когда фотография может занять всю ширину страницы */}
      <Article
        // Широкий вариант определяется начальной шириной из настроек
        isWide={
          appliedSettings.contentWidth.value === defaultArticleState.contentWidth.value
        }
      />
    </main>
  );
};
