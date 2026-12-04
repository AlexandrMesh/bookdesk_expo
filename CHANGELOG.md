# Changelog

## bookdesk

## 6.4.0
###### 2026-12-04
- [New] Finish date from the current page and a daily page pace (Profile)
- [New] Export the local library, notes, ratings, goals, and small cover thumbnails to an Excel file
- [New] Stricter book-cover search when adding a title
- [Change] Yandex Mobile Ads 8.7.0, Maven repo `maven.yandex.net`, interstitial after a book is added, R8 minify and resource shrink
- [Change] Optional Android hardware features: portrait and wifi are not required

## 6.3.1
###### 2026-09-27
- [New] Added local recommended books

## 6.3.0
###### 2025-12-18
- [New] New endpoint for AI recommendations (first openrouter and fallback Groq)
- [New] Board settings screen with order and visibility settings

## 6.2.2
###### 2025-12-04
- [Fix] API keys are in the `.env` for local dev and in the `eas secrets` for the prod builds

## 6.2.0
###### 2025-12-03
- [New] Added AI board with personalized book suggestions
- [Fixed] Splash screen background and icons

## 6.1.0
###### 2025-11-28
- [New] Added light theme and theme switcher
- [New] Added ability for creating category (genre)

## 6.0.0
###### 2025-11-17
- [New] New project platform (removed backend API and use SQL Lite)

## 4.9.4

###### 2025-10-08
- [New] Added Yandex Ads

## 4.9.3

###### 2025-10-06
- [Fix] SDK version

## 4.9.2

###### 2025-05-26
- [New] Added displaying information in the footer of goal items with Stat button

## 4.9.1

###### 2025-01-26
- [Fix] Fix displaying monthly goal progress value

## 4.9.0

###### 2025-01-26
- [New] Added `monthly` and `daily` goal types

## 4.8.0

###### 2025-01-17
- [New] Added search to the all boards

## 4.7.0

###### 2025-01-15
- [New] Added displaying User Custom Book List and ability to edit user custom book

## 4.6.0

###### 2025-01-06
- [New] Separated statistic views (Books, Pages, Rating)
- [Fix] Added limit to display user goal items (max 300 items)

## 4.5.0

###### 2024-12-30
- [New] Added `Similar books` block into BookDetails component

## 4.4.3

###### 2024-12-26
- [Fix] Removed validator for checking existing book for adding custom book

## 4.4.2

###### 2024-10-14
- [Fix] Back button functionality on the Add custom book view
- [Fix] Added autoFocus on the add custom book text input
- [Fix] Fixes for book details view

## 4.4.1

###### 2024-08-29
- [New] Added confirmation alert for deleting goal items and book notes
- [Fix] Small UI fixes

## 4.4.0

###### 2024-08-26
- [Fix] Reworked `BookNote` component

## 4.3.0

###### 2024-08-20
- [Fix] Reworked `SlideMenu` to screen or Modal
- [Fix] Fixed `estimatedItemSize` in FlashList
- [Fix] Autofocus for Search book input

## 4.2.0

###### 2024-08-16
- [Fix] Wrap components to `memo`
- [Fix] Use lazy-loading for components
- [Fix] Rework `BookSectionList` for boards to `FlashList`

## 4.1.0

###### 2024-08-13
- [Fix] Fix redux actions, selectors, reducers for using `pending`, `fulfilled` and `rejected` statuses
- [Fix] mmeo for `Like`, `Status`, `Rating`, `ModifiedDate` components

## 4.0.0

###### 2024-08-08
- [BREAKING] Reworked to use TypeScript
- [BREAKING] Reworked to use redux toolkit

## 3.2.0

###### 2024-08-01
- [Fix] Performance optimization
- [Fix] UI improvements

## 3.1.1

###### 2024-07-30
- [New] UI improvements for Statistic view

## 3.1.0

###### 2024-07-23
- [New] Support App Modal

## 3.0.0

###### 2024-07-18
- [New] Performance improvements
- [BREAKING] Update react native to `0.74.3`

## 2.20.0

###### 2024-07-16
- [New] interface improvements

## 2.19.0

###### 2024-07-15
- [New] Reworked change book status control

## 2.18.1

###### 2024-07-12
- [New] Performance improvements for book boards

## 2.18.0

###### 2024-07-11
- [New] Rating in the book item
- [New] Performance improvements for book boards

## 2.17.0

###### 2024-07-09
- [New] UI improvements
- [New] Added NoConnection View for the case with no internet

## 2.16.0

###### 2024-07-05
- [New] UI improvements
- [Fix] Expanded limit of characters for user comments (1000 -> 10000)

## 2.15.0

###### 2024-06-21
- [New] New top 100 readers statistic and rating

## 2.14.0

###### 2024-06-19
- [New] New statistic view
- [Fix] UI improvements

## 2.13.1

###### 2024-06-16
- [Fix] Performance improvements

## 2.13.0

###### 2024-06-14
- [Fix] Performance improvements

## 2.12.0

###### 2024-06-12
- [Fix] Performance improvements
- [Fix] UI improvements

## 2.11.0

###### 2024-06-09
- [Fix] Performance improvements

## 2.10.1

###### 2024-06-08
- [Fix] Improved performance of opening the slide menu with book status

## 2.10.0

###### 2024-06-07
- [Fix] Small fixes

## 2.9.0

###### 2024-06-06
- [New] New view and mechanism to force application update

## 2.8.0

###### 2024-06-04
- [New] New mechanism for switching API url

## 2.7.0

###### 2024-04-26
- [New] Delete goal item feature

## 2.6.2

###### 2024-04-26
- [Fix] Performance improvements

## 2.6.1

###### 2024-04-22
- [Fix] UI improvements

## 2.6.0

###### 2024-04-18
- [New] Goals feature

## 2.5.1

###### 2024-03-27
- [Fix] Changed to current date after switching book status
- [Fix] Small fixes in the translations

## 2.5.0

###### 2024-03-22
- [New] Rating system for user books

## 2.4.1

###### 2024-01-18
- [Fix] Small UI fixes

## 2.4.0

###### 2024-01-17
- [New] Added ability to add book comments

## 2.3.0

###### 2024-01-10
- [New] Added ability to change date added book in book status slide menu

## 2.2.3

###### 2024-01-09

- [Fix] Performance improvements

## 2.2.2

###### 2024-01-09

- [Fix] Performance improvements for loading data

## 2.2.1

###### 2024-01-08

- [Fix] Fix count books by year

## 2.2.0

###### 2024-01-08

- [New] Added sectioned book lists by year

## 2.1.0

###### 2024-01-04

- [New] Added updatable date for added books

## 2.0.2

###### 2023-11-24

- [Fix] Fixed translations and displaying validation API errors in SignIn and SignUp screens

## 2.0.1

###### 2023-11-24

- [Fix] Fix add custom book validation

## 2.0.0

###### 2023-11-24

- [New] Added add custom book feature

## 1.7.0

###### 2023-11-11

- [New] Added english version
- [Fix] Optimization the performance

## 1.6.0

###### 2023-10-30

- [Новое] Добавлен специальный экран для информирования пользователей при проведении технических работ

## 1.5.0

###### 2023-10-26

- [Новое] Закрытие модальных окон Фильтрации и Изменения статуса книг по кнопке Назад
- [Улучшение] Название книги теперь отображается в шапке модального окна с изменением статуса
- [Улучшение] Динамические размеры для модальных окон в зависимости от размера экрана
- [Улучшение] Улучшение экрана подробной информации о книге
- [Улучшение] Улучшение отображения интерфейса на планшетах

## 1.4.0

###### 2023-10-26

- [Новое] Добавлена возможность просмотра детальной информации о книге
- [Улучшение] Оптимизация размера приложения
- [Улучшение] Некоторые улучшения интерфейса

## 1.3.0

###### 2023-10-24

- [Новое] Добавлена функция оповещения о новой версии приложения
- [Улучшение] Оптимизация размера приложения
- [Улучшение] Некоторые улучшения интерфейса

## 1.2.0

###### 2023-10-22

- [Новое] Добавлен изменяемый рейтинг для книг
- [Исправление] Исправлена логика скрытия модального окна фильтрации после нажатия кнопки Сохранить (теперь оно плавно закрывается)
- [Исправление] Исправлено отображение количества актинвых категорий на кнопке Категории после применения фильтрации

## 1.1.0

###### 2023-10-17

- [Новое] Добавлена возможность поиска по авторам
- [Исправление] Исправлено появление экрана авторизации на секнуду перед запуском проверки авторизации
- [Исправление] Внесены правки в логику поиска, теперь поиск не запускается если добавлен пробел в запрос, или если предыдущий запрос равен текущему