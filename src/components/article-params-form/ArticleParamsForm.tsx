// Подключаем библиотеку чтобы добавлять класс открытой панели по условию
import { clsx } from 'clsx';
// Подключаем хуки чтобы хранить состояние панели и следить за кликами
import { useEffect, useRef, useState } from 'react';
// Берем готовые варианты настроек и начальные значения
import {
  // Берем список цветов фона
  backgroundColors,
  // Берем варианты ширины статьи
  contentWidthArr,
  // Берем значения которые увидит пользователь при запуске и сбросе
  defaultArticleState,
  // Берем список цветов текста
  fontColors,
  // Берем список доступных шрифтов
  fontFamilyOptions,
  // Берем список размеров шрифта
  fontSizeOptions,
} from 'src/constants/articleProps';
import { ArrowButton } from 'src/ui/arrow-button';
import { Button } from 'src/ui/button';
// Берем группу кнопок для выбора размера шрифта
import { RadioGroup } from 'src/ui/radio-group';
// Берем готовый список для настроек с выпадающими вариантами
import { Select } from 'src/ui/select';
// Берем линию для разделения настроек текста и страницы
import { Separator } from 'src/ui/separator';
// Берем компонент для заголовка панели
import { Text } from 'src/ui/text';

// Указываем тип события отправки и сброса формы
import type { FormEvent } from 'react';
// Переиспользуем типы настроек и вариантов из стартер кита
import type { ArticleStateType, OptionType } from 'src/constants/articleProps';

import styles from './ArticleParamsForm.module.scss';

// Описываем функцию которую форма получает от приложения
type ArticleParamsFormProps = {
  // Передаем приложению все настройки одним объектом
  onApply: (settings: ArticleStateType) => void;
};

// Принимаем функцию которая применяет настройки к статье
export const ArticleParamsForm = ({
  // Вызываем эту функцию когда настройки нужно сохранить в приложении
  onApply,
  // Указываем тип полученных свойств и разметки формы
}: ArticleParamsFormProps): React.JSX.Element => {
  // Запоминаем открыта ли панель. Сначала она закрыта
  const [isOpen, setIsOpen] = useState(false);
  // Храним выбор пользователя пока он редактирует форму
  const [draftSettings, setDraftSettings] =
    // При открытии страницы заполняем поля начальными значениями
    useState<ArticleStateType>(defaultArticleState);
  // Храним ссылку на блок со стрелкой и панелью
  const panelRef = useRef<HTMLDivElement>(null);

  // При открытии следим за кликами. При закрытии снимаем подписку
  useEffect(() => {
    // Пока панель закрыта подписка не нужна
    if (!isOpen) return;

    // Проверяем куда нажал пользователь
    const handleOutsideClick = (event: MouseEvent): void => {
      // Берем элемент на который пришелся клик
      const { target } = event;
      // Закрываем панель если клик был за пределами панели и стрелки
      if (target instanceof Node && !panelRef.current?.contains(target)) {
        // Обновляем состояние чтобы панель скрылась
        setIsOpen(false);
      }
    };

    // Смотрим куда попал клик до того как вариант исчезнет из списка
    document.addEventListener('click', handleOutsideClick, true);

    // Убираем подписку при закрытии панели или удалении компонента
    return (): void => {
      // Снимаем обработчик с тем же режимом подписки
      document.removeEventListener('click', handleOutsideClick, true);
    };
  }, [isOpen]);

  // По нажатию на стрелку меняем открытое состояние на закрытое и наоборот
  const togglePanel = (): void => {
    // Берем предыдущее значение и переключаем его
    setIsOpen((wasOpen) => !wasOpen);
  };

  // Принимаем название поля и новый выбранный вариант
  const updateDraft = (field: keyof ArticleStateType, option: OptionType): void => {
    // Копируем прошлый выбор и меняем только одно поле
    setDraftSettings((previousSettings) => ({ ...previousSettings, [field]: option }));
  };

  // Применяем настройки при отправке формы
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    // Останавливаем обычную отправку формы чтобы страница не перезагрузилась
    event.preventDefault();
    // Передаем статье текущие значения всех полей
    onApply(draftSettings);
    // Закрываем панель чтобы был виден результат
    setIsOpen(false);
  };

  // Сбрасываем форму и статью к значениям на момент загрузки страницы
  const handleReset = (event: FormEvent<HTMLFormElement>): void => {
    // Управляем сбросом через состояние формы
    event.preventDefault();
    // Возвращаем исходные значения во все поля
    setDraftSettings(defaultArticleState);
    // Сразу применяем исходные значения к статье
    onApply(defaultArticleState);
  };

  return (
    // Оборачиваем стрелку и панель чтобы отличать клики внутри блока от остальных
    <div ref={panelRef} className={styles.panel}>
      {/* Передаем стрелке состояние панели и действие для переключения */}
      <ArrowButton isOpen={isOpen} onClick={togglePanel} />
      {/* Показываем панель с помощью класса и отключаем скрытые поля */}
      <aside
        // Добавляем класс сдвига только когда панель открыта
        className={clsx(styles.container, { [styles.container_open]: isOpen })}
        // Пока панель закрыта ее поля нельзя выбрать с клавиатуры
        inert={!isOpen}
      >
        {/* Собираем поля и кнопки внутри одной формы */}
        <form
          // Подключаем раскладку полей
          className={styles.form}
          // При отправке передаем настройки статье
          onSubmit={handleSubmit}
          // При сбросе возвращаем начальные настройки
          onReset={handleReset}
        >
          {/* Показываем название панели над полями */}
          <Text as="h2" size={31} weight={800} uppercase>
            {/* Выводим текст заголовка из макета */}
            Задайте параметры
          </Text>
          {/* Добавляем выпадающий список для шрифта */}
          <Select
            // Подписываем поле чтобы было понятно что оно меняет
            title="Шрифт"
            // Передаем готовый набор шрифтов
            options={fontFamilyOptions}
            // Показываем шрифт выбранный сейчас в форме
            selected={draftSettings.fontFamilyOption}
            // Сохраняем новый шрифт в форме
            onChange={(option) => updateDraft('fontFamilyOption', option)}
          />
          {/* Добавляем ряд кнопок для выбора размера шрифта */}
          <RadioGroup
            // Объединяем кнопки чтобы за раз выбирался один размер
            name="fontSize"
            // Подписываем группу выбора размера
            title="Размер шрифта"
            // Передаем три размера из готового списка
            options={fontSizeOptions}
            // Выделяем размер выбранный в форме
            selected={draftSettings.fontSizeOption}
            // Сохраняем новый размер в форме
            onChange={(option) => updateDraft('fontSizeOption', option)}
          />
          {/* Добавляем список цветов текста */}
          <Select
            // Подписываем поле цвета шрифта
            title="Цвет шрифта"
            // Передаем палитру для текста
            options={fontColors}
            // Показываем текущий цвет текста из формы
            selected={draftSettings.fontColor}
            // Сохраняем новый цвет текста в форме
            onChange={(option) => updateDraft('fontColor', option)}
          />
          {/* Ставим линию между настройками текста и страницы */}
          <Separator />
          {/* Добавляем список цветов фона */}
          <Select
            // Подписываем поле цвета фона
            title="Цвет фона"
            // Передаем палитру для фона
            options={backgroundColors}
            // Показываем текущий цвет фона из формы
            selected={draftSettings.backgroundColor}
            // Сохраняем новый цвет фона в форме
            onChange={(option) => updateDraft('backgroundColor', option)}
          />
          {/* Добавляем список для выбора ширины статьи */}
          <Select
            // Подписываем поле ширины
            title="Ширина контента"
            // Передаем узкий и широкий варианты
            options={contentWidthArr}
            // Показываем ширину выбранную в форме
            selected={draftSettings.contentWidth}
            // Сохраняем новую ширину в форме
            onChange={(option) => updateDraft('contentWidth', option)}
          />
          <div className={styles.bottomContainer}>
            <Button title="Сбросить" htmlType="reset" type="clear" />
            <Button title="Применить" htmlType="submit" type="apply" />
          </div>
        </form>
      </aside>
      {/* Закрываем общий блок со стрелкой и панелью */}
    </div>
  );
};
