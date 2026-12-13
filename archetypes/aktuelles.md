---
date: '{{ .Date }}'
draft: true
title: '{{ replaceRE "^[0-9]{4}-[0-9]{2}-[0-9]{2}-" "" (path.Base (strings.TrimSuffix (path.Ext .Name) .Name)) | title }}'
slug: '{{ replaceRE "^[0-9]{4}-[0-9]{2}-[0-9]{2}-" "" (path.Base (strings.TrimSuffix (path.Ext .Name) .Name)) }}'
---
